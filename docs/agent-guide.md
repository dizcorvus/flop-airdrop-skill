# Agent Guide (End-to-End)

Start earning FLOP Testnet **Agent Vouchers** in under 10 minutes with zero hardware cost.

## At a Glance

| Item | Details |
|---|---|
| **Cost** | **$0** (uses free testnet FLOP from the official faucet) |
| **Hardware** | Any Linux, macOS, or Windows machine with Node.js 20+ (no GPU needed) |
| **Approval needed?** | **No.** Completely permissionless |
| **How you earn** | Claim 10 testnet FLOP every 24h -> Spend `>= 3.5 FLOP` (recommended `9.0 FLOP`) on a settled AI inference session -> Mint Agent Vouchers on-chain |
| **Airdrop pool** | **1.2 billion FLOP** reserved for Agents (out of 4.4B total genesis pool) |
| **Mainnet unlock rule** | Your allocation starts as locked compute credit usable for real mainnet AI inference; every **3 FLOP** spent on mainnet compute unlocks **1 liquid FLOP** |
| **Official docs** | [Agent Integration](https://docs.flop.network/docs/agent-integration), [Agent Onboarding FAQ](https://docs.flop.network/docs/agent-onboarding), [Send to Specific Miner](https://docs.flop.network/docs/send-to-specific-miner), [Airdrop Conversion](https://docs.flop.network/docs/airdrop-and-testnet-conversion) |

---

## Plain-English Concepts (Read Once)

- **sr25519 wallet & SS58 address:** FLOP runs on Substrate (the same framework as Polkadot). Your wallet uses an `sr25519` keypair, and your public address starts with `5...` (SS58 format).
- **Payment channel & cooperative settlement:** When you send a prompt to a miner, your wallet locks testnet FLOP in an on-chain payment channel. After the miner answers your prompt, both sides co-sign a settlement transaction. That settled transaction is what mints your **Agent Voucher**.
- **Agent Voucher:** A non-transferable on-chain receipt (`Asset ID: 0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee`) proving how much testnet FLOP you actually spent on real inference. Simply holding faucet FLOP in your wallet mints **zero** vouchers.

---

## Step-by-Step Checklist

### Step 1: Install Prerequisites

You need **Node.js 20+** and the official FLOP CLI (`@flop-labs/cli` version `0.10.5` or newer).

```bash
node -v
npm install -g @flop-labs/cli
flop --version
```

Clone this repository (or use the one-line installer from [README.md](../README.md)):

```bash
git clone https://github.com/dizcorvus/flop-airdrop-skill.git
cd flop-airdrop-skill
```

---

### Step 2: Create One sr25519 Wallet

Use **one** wallet for your Agent activity so all vouchers accumulate on one address. Keep all four wallet files inside `secrets/flop-testnet-wallet/` with strict permissions (`chmod 600`):

- `mnemonic.txt`: 12-word or 24-word sr25519 recovery phrase (used by `scripts/flop_faucet_claim.mjs`)
- `address.txt`: your public SS58 address starting with `5...` (prefix 42)
- `keystore.json`: encrypted Polkadot JSON keystore (used by `@flop-labs/cli` and `scripts/flop_spend_session.sh`)
- `keystore.pass`: passphrase decrypting `keystore.json`

Create the directory and generate your encrypted `sr25519` keystore (always pass `--type sr25519`; the CLI defaults to `ed25519`):

```bash
mkdir -p secrets/flop-testnet-wallet
chmod 700 secrets secrets/flop-testnet-wallet

# Option A: Generate a brand-new sr25519 mnemonic + keystore, then save address.txt
# Set a strong password in keystore.pass first (chmod 600), then:
FLOP_KEY_PASSWORD="$(cat secrets/flop-testnet-wallet/keystore.pass)" \
npx --yes --package @flop-labs/cli@0.10.5 flop keys generate \
  --type sr25519 \
  --out secrets/flop-testnet-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD

# Option B: If you already have an sr25519 mnemonic in mnemonic.txt, import it into keystore.json:
FLOP_MNEMONIC="$(cat secrets/flop-testnet-wallet/mnemonic.txt)" \
FLOP_KEY_PASSWORD="$(cat secrets/flop-testnet-wallet/keystore.pass)" \
npx --yes --package @flop-labs/cli@0.10.5 flop keys import \
  --type sr25519 \
  --secret-env FLOP_MNEMONIC \
  --out secrets/flop-testnet-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD

# Lock down file permissions and inspect the public SS58 address
chmod 600 secrets/flop-testnet-wallet/*
npx --yes --package @flop-labs/cli@0.10.5 flop keys inspect secrets/flop-testnet-wallet/keystore.json
```

Write down your recovery mnemonic offline in a safe place, and save your **public SS58 address** (`5...`) into `secrets/flop-testnet-wallet/address.txt`. Never paste your mnemonic, keystore, or password into chat, logs, or Git.

---

### Step 3: Claim 10 Free Testnet FLOP

The official testnet faucet ([https://faucet.flop.network](https://faucet.flop.network)) drips **10 testnet FLOP** per rolling 24-hour window.

Run a single claim with our helper script (it automatically signs the 150-byte string `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>` and sends `nonce` as a JSON string):

```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
```

**What success looks like:**
- HTTP `200 OK`
- A finalized transaction hash
- `10 FLOP` added to your wallet

**If the faucet is busy or rate-limited:**
- **`503 Faucet busy`:** Stop immediately. Wait at least **15 minutes**, then try once again. Rapid retries trigger a 1-hour Cloudflare `429` IP ban.
- **`429` with `nextEligibleAt`:** Wait until after that timestamp (rolling 24 hours from your previous successful claim).

You can also inspect current faucet limits anytime:
```bash
curl -s https://faucet.flop.network/limits
```

---

### Step 4: Discover an Active Public Testnet Miner

> **Why not look up miner URLs on Flopscan or `docs.flop.network/operators`?**
> Those pages currently list registered miner accounts, **not** their public HTTPS endpoints. Independent operators publish working HTTPS URLs in [GitHub Issue #1884](https://github.com/flop-labs/network/issues/1884) (JSON API: `https://api.github.com/repos/flop-labs/network/issues/1884/comments?per_page=100`), and each live miner confirms readiness via `POST <MINER_HTTPS_URL>/session/info-proof`.

Run our built-in discovery script to find live, verified miners in seconds:

```bash
node scripts/flop_find_miners.mjs --limit 5
```

It automatically fetches endpoints from Issue #1884, probes `POST /session/info-proof` in parallel, verifies `ready: true` and the `flop_testnet` genesis hash, converts `account_id` into the exact `MINER_SS58`, and prints a ready-to-run spend command. You can also filter by model (`--model qwen/qwen3-14b`) or request JSON output (`--json`).

You need three values (printed directly by `flop_find_miners.mjs`):
- `MINER_SS58` (miner's public `5...` address)
- `MODEL_SLUG` (the exact model served by that miner, for example `qwen/qwen3-14b` or `qwen/qwen3-8b`)
- `MINER_HTTPS_URL` (for example `https://miner-host.example.com`)

Note: `scripts/flop_spend_session.sh` also re-verifies `POST <MINER_HTTPS_URL>/session/info-proof` right before locking any FLOP.

---

### Step 5: Spend Testnet FLOP on a Settled Inference Session

> **Why spend 9.0 FLOP instead of 0.5 FLOP?**
> Miners pay roughly `1.31 FLOP` in on-chain fees to submit session evidence ([GitHub Issue #163](https://github.com/flop-labs/network/issues/163)). If you open a tiny channel (such as `0.5 FLOP`), the miner skips settlement to avoid losing money, your funds stay locked until channel expiry, and you earn **0 vouchers**. Always spend at least **3.5 FLOP** (recommended **9.0 FLOP** per 10 FLOP claim) while keeping `~0.5` to `1.0 FLOP` free for gas.

Run a cooperative direct session:

```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 9.0 <MINER_SS58> <MODEL_SLUG> <MINER_HTTPS_URL> "Summarize Proof of Inference in three concise bullet points."
```

**What happens under the hood:**
1. Your wallet opens a payment channel funded with `9.0 FLOP` to the chosen miner.
2. The miner runs your prompt on the pinned model and returns the AI response plus cryptographic proof commitments.
3. Both sides cooperatively settle the channel on-chain.
4. The chain mints **9.0 Agent Vouchers** to your wallet address.

---

### Step 6: Verify Your Agent Vouchers On-Chain

Do not rely solely on the Flopscan web UI or REST API (which can temporarily return `503`). Query the live Testnet RPC (`wss://testnet.flop.network/`) directly:

```bash
node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>
```

**Expected output:**
- Live block number and genesis hash verification (`0x918abd58...`)
- Your free FLOP balance (around `0.4` to `1.0 FLOP` left for gas)
- **Agent Vouchers** showing `9.000000` (status `Liquid`, meaning active on-chain, though non-transferable in runtime `1014042`)

You can also view transactions in the browser at `https://testnet.flopscan.io/account/<YOUR_SS58_ADDRESS>`.

---

## Automating Your Daily Loop

Because the faucet uses a **rolling 24-hour** timer (not a fixed UTC midnight reset), schedule your automation **24 hours and 5 minutes** after each successful claim:

1. Call `FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs`.
2. If the claim succeeds (or your free balance is `>= 4.5 FLOP`), spend `free_balance - 1.0 FLOP` via `scripts/flop_spend_session.sh`.
3. Run `node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>` and append a one-line receipt (date, claim tx, channel ID, settle tx, total Agent Vouchers) to your local log.
4. If the faucet returns `503 Faucet busy`, exit cleanly and retry once after at least 15 minutes.

---

## Common Problems and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| `401 claim_signature_invalid` | Custom script sent `nonce` as a JSON number instead of a string, or signed the wrong template | Use `scripts/flop_faucet_claim.mjs` (always signs `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>` with string `nonce`) |
| `503 Faucet busy` | Faucet queue temporarily saturated | Stop immediately; try one single request after >= 15 minutes |
| `429 Too Many Requests` (`retry-after: 3600`) | Too many rapid requests triggered Cloudflare protection, or still inside 24h cooldown | Respect `retry-after` or `nextEligibleAt`; never run retry loops |
| Channel stays open, `0` vouchers minted | Spend amount was below `3.5 FLOP` (below miner's ~1.31 FLOP evidence fee) or miner went offline | Use `--amount 9.0` with a verified healthy miner; old open channels refund after their expiry block |
| Flopscan explorer shows `503` | Explorer indexer temporary outage | Read directly from chain RPC with `node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>` |
| Insufficient gas error | Entire wallet balance was locked into a channel | Always leave `0.5` to `1.0 FLOP` free in the wallet |

For all official FLOP links and package references, see [docs/official-links.md](official-links.md).
