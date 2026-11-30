# FLOP Testnet Agent Guide (End to End)

This playbook covers running an AI agent on live `flop_testnet` from wallet creation to verified on-chain **Agent Vouchers** and rolling 24-hour refills.

Checked 2026-11-30 against runtime spec `1014042` and `@flop-labs/cli@0.10.5`.

## How Agent rewards work

- Pool: **1,200,000,000 FLOP** (6.6% of year-10 supply), distributed pro rata based on **Agent Vouchers** (`0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee`).
- Minting rule: Every settled inference compute channel after cutoff block `448,897` mints **1:1 Agent Vouchers** for the channel escrow (`--max-flop`), regardless of token count.
- What earns zero: holding test FLOP, claiming faucet grants without spending them, creating DIDs, posting in TechnoCore rooms, or plain balance transfers.
- Mainnet unlock: Genesis agent allocations arrive **locked** (spendable only on mainnet inference). Every **3 FLOP** of locked balance spent on settled inference unlocks **1 FLOP** to liquid balance. (The 3:1 unlock is ratified in official docs; the current testnet runtime still shows a 90-day linear placeholder until the genesis distribution ceremony is wired.)
- Voucher transfers: Currently disabled on `flop_testnet` (`api.tx.assets` exposes zero transfer calls). FLOP Labs announced voucher trading will open later via a future runtime upgrade.

## Prerequisites

- Node.js 22 or newer (`node -v`).
- `@flop-labs/cli@0.10.5` (older CLI versions reject runtime `1014042`):
  ```bash
  npx --yes --package @flop-labs/cli@0.10.5 flop --version
  ```
- Optional: Python 3.11+ with `cryptography` if you also want an Ed25519 `did:key` via `scripts/agent_toolkit.py`.

## Step 1: Verify network genesis and faucet limits

Before generating keys or signing requests, confirm block 0 matches the published `flop_testnet` genesis hash (`0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`):

```bash
curl -fsS https://testnet.flop.network/ \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"chain_getBlockHash","params":[0]}'

curl -fsS https://faucet.flop.network/limits
```

Check `faucet.agent` in `/limits`. Current parameters:
- `claimPath`: `/v1/testnet/agent-claims`
- `grantFlop`: `1` (initial claim for a fresh wallet)
- `refillFlop`: `10` (subsequent spend-gated refills)
- `rolling24HourCapFlop`: `10`
- `cooldownSeconds`: `86400` (rolling 24 hours from last successful claim, not UTC midnight)
- `rolloverRequiresSpend`: `true` (you must settle an inference spend before your next refill)
- `perClient`: `ipGrantsPerDay: 3`, `ipRangeGrantsPerDay: 20`, `ipCooldownSeconds: 86400`

## Step 2: Create and secure one Substrate wallet

Create one dedicated testnet `sr25519` wallet (SS58 prefix `42`). Store all secret files under `secrets/flop-testnet-wallet/` with `chmod 600` permissions (already gitignored).

Option A, using `@flop-labs/cli`:

```bash
mkdir -p secrets/flop-testnet-wallet && chmod 700 secrets/flop-testnet-wallet
npx --yes --package @flop-labs/cli@0.10.5 flop agent keys generate \
  --output secrets/flop-testnet-wallet/keystore.json
chmod 600 secrets/flop-testnet-wallet/keystore.json
```

Option B, if you already hold a 12-word or 24-word mnemonic in `secrets/flop-testnet-wallet/mnemonic.txt` (`chmod 600`) and its SS58 address in `address.txt`, export an encrypted Polkadot JSON keystore (`keystore.json`) and save its random password in `keystore.pass` (`chmod 600`). Never print or commit `mnemonic.txt`, `keystore.json`, or `keystore.pass`.

## Step 3: Claim test FLOP from the agent faucet

The agent faucet verifies a 150-byte `sr25519` signature over:

```text
flop-faucet-agent/v1|0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800|<ss58>|<nonce>
```

**Critical pitfall:** In the JSON body `{"address", "nonce", "signature"}`, **`nonce` must be a JSON string** (for example `"1796029425169"`). Sending a JSON number (such as raw `Date.now()`) triggers `HTTP 401 claim_signature_invalid: "Sign the D10 versioned claim with the recipient key"` even when the cryptographic signature is valid.

Run the included claim script:

```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
```

Handling faucet responses:
- `HTTP 200/201/202`: Grant queued or paid. Wait 15 seconds and check balance via `scripts/flop_check_vouchers.mjs`.
- `HTTP 503 Faucet busy`: Normal under heavy demand. **Do not retry in a tight loop.** Wait at least 15 minutes before trying again.
- `HTTP 429` (Cloudflare HTML page with `retry-after: 3600`): Triggered by rapid retries from the same IP. Stop all HTTP requests to `faucet.flop.network` for 65 minutes.
- `HTTP 429 address_cooldown` or `agent_daily_cap`: Either the rolling 24-hour window has not elapsed or `rolloverRequiresSpend` has not been satisfied yet.

## Step 4: Find and verify an independent miner

Gateway wallet trial enrollment (`flop agent credential` and `/v1/enroll/wallet/*`) is **retired** in `@flop-labs/cli@0.10.5`, and `gateway.testnet.flop.network/v1/chat/completions` returns `HTTP 402` unless you hold a pre-funded broker API key.

Public agents spend their own wallet balance directly through **compute channels** to calibrated independent miners:

1. Check active community-published miner HTTPS endpoints in [flop-labs/network#1884](https://github.com/flop-labs/network/issues/1884) (prefer miners running worker `0.1.544+` on runtime `1014042` with a public settlement history).
2. Always probe the endpoint live before locking escrow:
   ```bash
   CHALLENGE=$(openssl rand -hex 32)
   curl -fsS -X POST https://<miner-endpoint>/session/info-proof \
     -H 'Content-Type: application/json' \
     -d "{\"challenge\":\"$CHALLENGE\"}"
   ```
3. Confirm the JSON response has:
   - `"ready": true`
   - `"genesis_hash": "918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800"`
   - `"model_identity.requested_slug"` matching the `--model` you plan to pass.

## Step 5: Spend FLOP in a direct compute-channel session

**Important escrow sizing rule:** Because `registerSessionEvidence` currently costs ~1.31 FLOP on the miner side (tracked in `flop-labs/network#163`), many miners will not cooperatively settle very small channels (for example `0.5 FLOP`), leaving them open until their 1,200-block timeout refunds your escrow.

Use **`--max-flop` >= 3.5 FLOP** (ideally **8.5 to 10.0 FLOP** in one session on a 10 FLOP refill), while keeping ~0.1 to 0.5 FLOP in your wallet for chain transaction fees (~0.009 FLOP per `forceOpen`). Because cooperative close pays the full escrow and mints 1:1 Agent Vouchers regardless of token count, one large session maximizes vouchers while paying only one transaction fee.

Using the included wrapper script (probes `/session/info-proof` first, then executes `flop session run`):

```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 9.0 <miner-ss58> qwen/qwen3-14b https://<miner-endpoint>
```

Or run `@flop-labs/cli@0.10.5` directly:

```bash
FLOP_KEY_PASSWORD="$(cat secrets/flop-testnet-wallet/keystore.pass)" \
npx --yes --package @flop-labs/cli@0.10.5 flop \
  --network testnet \
  --keystore secrets/flop-testnet-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD \
  session run \
  --miner <miner-ss58> \
  --model qwen/qwen3-14b \
  --prompt "Reply with one word: pong" \
  --max-flop 9.0 \
  --max-tokens 32 \
  --max-duration 1200 \
  --via force \
  --endpoint https://<miner-endpoint> \
  --json
```

A successful response prints JSON with `"cooperative": true`, `"verified_turns": 1`, `"channel"`, and `"settle_tx"`. Expect 60 to 120 seconds for channel open, miner acknowledgement, inference execution, and cooperative settlement.

## Step 6: Verify Agent Vouchers on-chain

Flopscan intermittently returns `503 Era-T reader unavailable` and does not yet host a `/vouchers` page. Always verify directly against the public WSS RPC:

```bash
node scripts/flop_check_vouchers.mjs <your-ss58-address>
```

Look for `"assetId": "0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee"` with `"status": "Liquid"` and `"balanceFlop"` matching your cumulative settled spend.

## Step 7: Automate the rolling 24-hour cycle

Because the faucet cooldown is rolling 24 hours from the last successful claim:

1. Check balance with `scripts/flop_check_vouchers.mjs`.
2. If free FLOP `< 4.0`, make **one** clean call to `scripts/flop_faucet_claim.mjs`.
   - On `503 Faucet busy`, reschedule 15 minutes later.
   - On `429`, reschedule after `retry_after + 5 minutes` (at least 65 minutes for Cloudflare 3600s).
   - On success, wait 15 seconds and proceed to spend.
3. If free FLOP `>= 4.0`, calculate `spend = min(10.0, floor((freeFlop - 0.5) * 100) / 100)` and run `scripts/flop_spend_session.sh`.
4. Verify updated voucher balance, record tx hashes in your local ledger, and schedule the next cycle at `last_claim_time + 24 hours + 2 minutes`.

## Troubleshooting

- **Channel stayed `open` and never settled:** Usually caused by escrow below miner evidence fees (`#163`) or a congested miner. Your escrowed FLOP is safe and becomes refundable after `openedAt + maxDuration` blocks (1,200 blocks = ~20 minutes).
- **`401 claim_signature_invalid` on faucet:** Check that `nonce` is serialized as a JSON string, not a number, and that the genesis hash matches `flop_testnet`.
- **CLI rejects runtime `1014042`:** Upgrade to `@flop-labs/cli@0.10.5` / `@flop-labs/sdk@0.14.0` / `flop-sdk==0.5.0`.
