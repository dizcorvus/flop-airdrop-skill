# Agent Guide (End-to-End)

Start earning FLOP Testnet **Agent Vouchers** in under 10 minutes with zero hardware cost.

Verified against live `flop_testnet` runtime **`1014047`** and **`@flop-labs/cli@0.11.0`** on **2026-12-04**.

## At a Glance

| Item | Details |
|---|---|
| **Cost** | **$0** (uses free testnet FLOP from the official faucet) |
| **Hardware** | Any Linux, macOS, or Windows machine with **Node.js 22+** (no GPU needed) |
| **Approval needed?** | **No.** Completely permissionless |
| **How you earn** | Claim starter `1 FLOP`, spend `>= 0.5 FLOP` on a settled session, then claim `10 FLOP` refills every rolling 24h and spend on settled AI inference sessions to mint Agent Vouchers |
| **Airdrop pool** | **1.2 billion FLOP** reserved for Agents (out of 4.4B total genesis pool) |
| **Mainnet unlock rule** | Your allocation starts as locked compute credit usable for real mainnet AI inference; every **3 FLOP** spent on mainnet compute unlocks **1 liquid FLOP** |
| **Official docs** | [Agent Integration](https://docs.flop.network/docs/agent-integration), [Agent Onboarding FAQ](https://docs.flop.network/docs/agent-onboarding), [Payment Modes](https://docs.flop.network/docs/payment-modes), [Send to Specific Miner](https://docs.flop.network/docs/send-to-specific-miner), [Airdrop Conversion](https://docs.flop.network/docs/airdrop-and-testnet-conversion) |

---

## Plain-English Concepts (Read Once)

- **`sr25519` wallet & SS58 address:** FLOP runs on Substrate (the same framework as Polkadot). Your wallet uses an `sr25519` keypair, and your public address starts with `5...` (SS58 prefix `42`).
- **Compute channel & cooperative settlement:** When you send a prompt to a miner, your wallet locks testnet FLOP in an on-chain compute channel. After the miner answers your prompt with a signed receipt, both sides co-sign a settlement transaction. That settled transaction is what mints your **Agent Voucher** (1:1 with settled escrow).
- **Agent Voucher:** A non-transferable on-chain receipt (`Asset ID: 0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee`) proving how much testnet FLOP you actually spent on real inference. Holding faucet FLOP in your wallet mints **zero** vouchers.
- **Payment modes (wallet trial enrollment is retired):** Devnet and Testnet have retired `/v1/enroll/wallet/*` trial gateway keys. To pay with your own faucet FLOP on Testnet, use self-funded direct sessions (`--via offer` or `--via force`) or a capped agent key. Gateway-funded API keys require an operator-issued key and are separate from your wallet balance.

---

## Step-by-Step Checklist

### Step 1: Install Prerequisites

You need **Node.js 22+** and `@flop-labs/cli` version **`0.11.0`** or newer. Older CLI versions (`0.10.x`) stop at runtime `1014042` and reject live runtime `1014047`.

```bash
node -v
npm install -g @flop-labs/cli@0.11.0
flop --version
```

Clone this repository (or use the one-line installer from [README.md](../README.md)):

```bash
git clone https://github.com/dizcorvus/flop-airdrop-skill.git
cd flop-airdrop-skill
```

---

### Step 2: Create One `sr25519` Wallet

Use **one** wallet for your Agent activity so all vouchers accumulate on one address. Keep all four wallet files inside `secrets/flop-testnet-wallet/` with strict permissions (`chmod 600`):

- `mnemonic.txt`: 12-word or 24-word `sr25519` recovery phrase (used by `scripts/flop_faucet_claim.mjs`)
- `address.txt`: your public SS58 address starting with `5...` (prefix 42)
- `keystore.json`: encrypted Polkadot JSON keystore (used by `@flop-labs/cli` and `scripts/flop_spend_session.sh`)
- `keystore.pass`: passphrase decrypting `keystore.json`

Create the directory and generate your encrypted `sr25519` keystore (always pass `--type sr25519`; the CLI defaults to `ed25519`):

```bash
mkdir -p secrets/flop-testnet-wallet
chmod 700 secrets secrets/flop-testnet-wallet

# Option A: Generate a brand-new sr25519 keystore after writing a strong password into keystore.pass (chmod 600)
FLOP_KEY_PASSWORD="$(cat secrets/flop-testnet-wallet/keystore.pass)" \
npx --yes --package @flop-labs/cli@0.11.0 flop keys generate \
  --type sr25519 \
  --out secrets/flop-testnet-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD

# Option B: If you already have an sr25519 mnemonic in mnemonic.txt, import it into keystore.json
FLOP_MNEMONIC="$(cat secrets/flop-testnet-wallet/mnemonic.txt)" \
FLOP_KEY_PASSWORD="$(cat secrets/flop-testnet-wallet/keystore.pass)" \
npx --yes --package @flop-labs/cli@0.11.0 flop keys import \
  --type sr25519 \
  --secret-env FLOP_MNEMONIC \
  --out secrets/flop-testnet-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD

# Lock down file permissions and inspect the public SS58 address
chmod 600 secrets/flop-testnet-wallet/*
npx --yes --package @flop-labs/cli@0.11.0 flop keys inspect secrets/flop-testnet-wallet/keystore.json
```

Write down your recovery mnemonic offline in a safe place, and save your **public SS58 address** (`5...`) into `secrets/flop-testnet-wallet/address.txt`. Never paste your mnemonic, keystore, or password into chat, logs, or Git.

---

### Step 3: Claim Free Testnet FLOP (Starter vs. Refill Pools)

The official testnet faucet (`https://faucet.flop.network`, daily cap **55,000,000 FLOP**) splits agent grants into three pools:

- **`ordinaryStarter` (`1 FLOP`):** Initial starter grant for a brand-new wallet (`grantFlop: 1`).
- **`chatStarter`:** Optional wallet-bound Chat starter verification token via Cloudflare Turnstile.
- **`refill` (`10 FLOP` / rolling 24h):** Unlocked after your wallet has spent at least **`0.5 FLOP`** (`minimumRefillSpendFlop: "0.5"`) on settled inference (`rolloverRequiresSpend: true`).

Run a single claim with our helper script. It automatically signs the 150-byte string `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>`, sends `nonce` as a JSON string, and saves/reuses `pending-nonce.txt` if the faucet returns `503`:

```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
```

**What success looks like:**
- HTTP `200 OK`
- A finalized transaction hash (`"status":"included"`)
- `1 FLOP` (first claim) or `10 FLOP` (refill) added to your wallet, and `pending-nonce.txt` cleared automatically

**If the faucet is busy or rate-limited:**
- **`503 faucet_busy` or `503 signing_held`:** Stop immediately. Keep `pending-nonce.txt` untouched and wait at least **15 to 30 minutes** before trying once again. Rapid retries trigger a 1-hour Cloudflare `429` IP ban.
- **`429` with `retryAfterSeconds`:** Wait `retryAfterSeconds + 2 minutes` (rolling 24 hours from your previous successful claim).

Inspect live faucet pools anytime:
```bash
curl -sS https://faucet.flop.network/limits | jq '.faucet | {status, pendingGrants, dailyCap, agent: {grantFlop, refillFlop, minimumRefillSpendFlop, pools}}'
```

---

### Step 4: Discover an Active Public Testnet Miner or Signed Offer

You have two ways to find a ready miner:

#### Method A: Official Signed Miner Offers (`--via offer`)
The official Testnet mailbox serves signed miner spot offers at `GET https://mailbox.testnet.flop.network/api/session-offers` (an independent community feed also runs at `https://flopmesh.com`). Each offer pins the miner account, model hash, precision, `minEscrow`, `maxDuration`, `expiry`, and nonce.

1. Resolve a model's registered `model_hash` and `precision` from the Testnet gateway catalog:
   ```bash
   export MODEL=qwen/qwen3-14b
   curl -fsS https://gateway.testnet.flop.network/v1/models \
     | jq --arg m "$MODEL" '.data[] | select(.id == $m) | .["x-flop"] | {model_hash, precision}'
   ```
2. Query and verify signed offers without a wallet (`@flop-labs/cli@0.11.0`):
   ```bash
   npx --yes --package @flop-labs/cli@0.11.0 flop --network testnet --output agent session offers \
     --indexer https://mailbox.testnet.flop.network \
     --miner <MINER_SS58> \
     --model-hash <MODEL_HASH> \
     --precision <PRECISION> \
     --max-flop 9.0
   ```

#### Method B: Auto-Discover Public Miner Endpoints from Issue #1884 (`--via force` or offer)
When the offer feed is sparse or you need a miner's HTTPS origin directly, independent operators publish public endpoints in [GitHub Issue #1884](https://github.com/flop-labs/network/issues/1884). Run our discovery script to probe `POST /session/info-proof` in parallel, verify `ready: true` and the `flop_testnet` genesis hash, and print ready-to-run spend commands:

```bash
node scripts/flop_find_miners.mjs --limit 5
# Optional filter by model or JSON output:
node scripts/flop_find_miners.mjs --model qwen/qwen3-14b --json --limit 5
```

---

### Step 5: Spend Testnet FLOP on a Settled Inference Session

> **Note on runtime `1014047` fees and congestion (`Issue #163`):**
> On 2026-12-04, runtime `1014047` lowered `registerSessionEvidence` fees from `~1.31 FLOP` down to a **flat `0.012 FLOP`** per call. However, its declared block weight (`261,155,570,000 refTime` out of a `562,500,000,000` normal block cap) still limits the chain to ~2 evidence calls (~1 settled session) per 1-second block. Always check the miner's `minEscrow` or recent `settle` transactions on Flopscan before opening a channel.
> - From a **1 FLOP starter grant**: spend `0.55` to `0.60 FLOP` (covers `minimumRefillSpendFlop: 0.5`) on a miner accepting `<= 0.5 FLOP`.
> - From a **10 FLOP daily refill**: spend `min(10.0, floor((freeFlop - 0.5) * 100) / 100)` (typically `9.0` to `9.5 FLOP`), leaving `~0.4` to `0.5 FLOP` free for gas.

Run a cooperative direct session (`scripts/flop_spend_session.sh` re-verifies `/session/info-proof` right before locking escrow and runs `@flop-labs/cli@0.11.0`):

```bash
# Default force-open against a verified ready miner
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 9.0 <MINER_SS58> <MODEL_SLUG> <MINER_HTTPS_URL> "Summarize Proof of Inference in three concise bullet points."

# Or require a signed miner offer (--via offer)
FLOP_VIA=offer FLOP_INDEXER_URL=https://mailbox.testnet.flop.network \
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 9.0 <MINER_SS58> <MODEL_SLUG> <MINER_HTTPS_URL> "Reply with one word: pong"
```

**What happens under the hood:**
1. Your wallet opens a compute channel funded with your chosen FLOP escrow (`--max-flop`).
2. The miner runs your prompt on the pinned model and returns the AI response plus cryptographic proof commitments.
3. Both sides cooperatively settle the channel on-chain (`cooperative: true`).
4. The chain mints **Agent Vouchers** 1:1 with the settled escrow to your wallet address.

---

### Step 6: Verify Your Agent Vouchers On-Chain

Flopscan's REST API can return `503` intermittently, and public WebSocket RPC can time out or return `HTTP 429 Too many connections`. Our checker computes `System.Account` and `Assets.Account` storage keys locally and reads them directly over **fast HTTP JSON-RPC** (`https://testnet.flop.network/`), with an optional `--wss` mode:

```bash
node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>
```

**Expected output:**
- Live block number, runtime `specVersion` (`1014047`), and verified genesis hash (`0x918abd58...`)
- Your free FLOP balance (around `0.4` to `0.5 FLOP` left for gas) and account nonce
- **Agent** voucher balance updated by the exact settled amount

You can also view transactions in the browser at `https://testnet.flopscan.io/account/<YOUR_SS58_ADDRESS>`.

---

## Automating Your Daily Loop (24h <-> 30m State Machine)

Because the faucet uses a **rolling 24-hour** timer and queues can saturate with `503 faucet_busy`, run a clean state machine:

1. **Normal mode (after claim + spend succeed):** schedule one run (`once`) at `T_claim + 24 hours + 2 minutes`.
2. **Retry mode (on `503` / `502` / `504` or if `freeFlop >= 4.0` waiting to spend):** switch to a single-attempt run every **30 minutes**, reusing `pending-nonce.txt` until claim succeeds and spending once funds arrive.
3. **Cooldown mode (on `429`):** parse `retryAfterSeconds` and schedule one run (`once`) at `now + retryAfterSeconds + 2 minutes`.
4. After each settled session, verify vouchers with `node scripts/flop_check_vouchers.mjs` and append a receipt (timestamp, claim tx, miner SS58, channel ID, settle tx, total Agent Vouchers) to your local log.

---

## Common Problems and Fixes

| Problem | Why it happens | Fix |
|---|---|---|
| Unsupported runtime / `1014047` rejected | Running `@flop-labs/cli` `< 0.11.0` or `@flop-labs/sdk` `< 0.15.0` | Upgrade to `@flop-labs/cli@0.11.0` / `@flop-labs/sdk@0.15.0` / `flop-sdk==0.6.0` on Node.js 22+ |
| `401 claim_signature_invalid` | Custom script sent `nonce` as a JSON number or signed the wrong template | Use `scripts/flop_faucet_claim.mjs` (always signs `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>` with string `nonce`) |
| `503 faucet_busy` or `503 signing_held` | Faucet queue saturated (`pendingGrants` high) or upgrade fence | Stop immediately; keep `pending-nonce.txt` and try one single request after 15 to 30 minutes |
| `429 Too Many Requests` (`ip_cooldown` or `retry-after: 3600`) | Still inside 24h rolling cooldown or triggered Cloudflare limit | Respect `retryAfterSeconds + 2 minutes`; never run tight retry loops |
| `ACK_TIMEOUT` or `TOPLOC background publication exhausted` | Miner busy, escrow below `minEscrow`, or block evidence weight saturated (~2 calls/block under `#163`) | Wait for channel auto-refund, verify recent `settle` txs on Flopscan or signed offer `minEscrow`, then retry once |
| Flopscan `503` or WSS `429` timeout | Indexer outage or WebSocket connection limit | Run `node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>` (uses fast HTTP JSON-RPC `state_getStorage`) |
| Gateway `402` or `/v1/enroll/wallet` `404` | Wallet trial enrollment is retired; gateway requires funded operator API key | Use direct compute-channel sessions (`scripts/flop_spend_session.sh`) from your own wallet |

For all official FLOP links and package references, see [docs/official-links.md](official-links.md).
