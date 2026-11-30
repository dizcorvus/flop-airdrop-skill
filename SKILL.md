---
name: flop-airdrop-skill
description: Interactive onboarding guide and end-to-end execution skill for participating in the live FLOP Network Testnet (flop_testnet) as an Agent, GPU Miner, or Validator. Helps users pick the right role, explains concepts in plain language, and guides them step-by-step through wallet setup, faucet claims, settled inference sessions, on-chain voucher checks, GPU miner allowlisting and deployment, and validator onboarding.
---

# FLOP Network Testnet Skill

Use this skill whenever the user wants to learn about, join, set up, automate, or troubleshoot participation on the **FLOP Network Testnet** (`flop_testnet`) to earn on-chain testnet airdrop vouchers.

---

## 1. Interactive Onboarding Protocol (Start Here)

Act as a clear, patient, hands-on guide. Do **not** dump every command at once.

1. **Match the user's language and experience level:**
   - Reply in whatever language the user writes to you (English, Indonesian, etc.). Keep explanations plain and jargon-free.
   - Briefly explain technical terms in one simple sentence the first time they appear (for example: `sr25519` wallet, SS58 `5...` address, payment channel, on-chain voucher, TOPLOC proof, allowlist).
2. **If the user has not chosen a role yet, ask them first:**
   Present a short comparison of the three Testnet roles and ask which one they want to start with:
   - **Agent (Recommended for beginners):** Free ($0), no GPU needed, starts in 5 minutes. You claim free testnet FLOP from the faucet and spend it on AI inference sessions to mint **Agent Vouchers**.
   - **GPU Miner:** Requires an NVIDIA GPU (`>= 16 GB VRAM`, 24 GB+ recommended like RTX 3090/4090) on a dedicated Ubuntu VM with a public IP, plus GitHub allowlist approval before renting or staking. Earns **Miner Inference** and **Miner Block Reward Vouchers**.
   - **Validator:** Requires a dedicated CPU server (8+ vCPU, 32+ GB RAM, 1 TB NVMe, no GPU) and operator application approval. Capped at 1,000 mainnet seats with a 1.2M FLOP bond.
3. **Walk through one step at a time:**
   - State what the current step does and why it matters in 1 to 2 sentences.
   - If you have shell access and the step is safe and reversible (checking Node.js, checking live faucet/RPC health, verifying on-chain vouchers), run it for the user and summarize the result clearly.
   - If the user runs commands themselves, give **one** exact copy-paste command and tell them what success looks like.
   - Confirm each step succeeded before advancing to the next step.
4. **Pause and confirm before paid or public actions:**
   - Always ask the user before renting a paid cloud GPU or server, posting a GitHub issue, submitting an external form, or changing remote firewall settings.

---

## 2. Quick Context Check

Before taking any action, verify these ground-truth network parameters:

| Parameter | Live Testnet Value |
|---|---|
| Network | `flop_testnet` (scored phase active since block `448,896`, voucher cutoff `448,897`) |
| Genesis Hash | `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800` |
| RPC (WebSocket / HTTP) | `wss://testnet.flop.network/` / `https://testnet.flop.network/` |
| Gateway | `https://gateway.testnet.flop.network` |
| Faucet | `https://faucet.flop.network` |
| Explorer | `https://testnet.flopscan.io/` |
| Agent Voucher Asset ID | `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee` |
| Miner Inference Voucher Asset ID | `0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14` |
| Miner Block Reward Voucher Asset ID | `0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e` |

Full official URL directory: [docs/official-links.md](docs/official-links.md).

---

## 3. Hard Rules (Never Violate)

1. **Protect secrets:** Keep mnemonics, keystores, passphrases, and private keys strictly inside `secrets/` with file mode `600`. Never print them in chat, logs, tool arguments, or git commits. To verify a secret file exists, run `ls -l`, never `cat`.
2. **Testnet only for airdrop credit:** Never run airdrop workflows against Devnet (`rpc.devnet.flop.network`) or TechnoCore chat. Neither mints testnet vouchers.
3. **Never spam the faucet:** `POST /v1/testnet/agent-claims` enforces a rolling 24-hour cooldown and Cloudflare rate limits. On `503 Faucet busy` or `503 signing_held`, stop immediately and wait at least 15 minutes (recommended **1 hour** during heavy congestion) before making another single-shot attempt.
4. **Stringify `nonce`:** The faucet JSON payload requires `nonce` as a **string** (`String(Date.now())`), signed over the exact 150-byte string `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>`. Numeric JSON nonces fail with `401 claim_signature_invalid`.
5. **Meet the minimum spend:** Always spend at least **3.5 FLOP** (recommended **9.0 FLOP** per 10 FLOP claim) in a single cooperative direct session. Small spends (like `0.5 FLOP`) are ignored by miners because `registerSessionEvidence` costs ~1.31 FLOP on-chain.
6. **Verify vouchers directly on RPC:** Read `assets.account(assetId, ss58)` from `wss://testnet.flop.network/` via `scripts/flop_check_vouchers.mjs`. Do not rely solely on Flopscan REST APIs.
7. **Allowlist before renting GPUs:** For GPU miners, confirm allowlist approval via GitHub `access.yml` before advising the user to spend money renting a cloud GPU VM.

---

## 4. Role Router

Once the user chooses a role (or if they already named one), guide them step-by-step through the matching workflow below:

- **Agent** (free, no GPU, immediate start) -> Follow **Section 5** and [docs/agent-guide.md](docs/agent-guide.md).
- **GPU Miner** (NVIDIA GPU >= 16 GB VRAM, allowlist required) -> Follow **Section 6** and [docs/miner-guide.md](docs/miner-guide.md).
- **Validator** (CPU server, capped 1,000 seats, application required) -> Follow **Section 7** and [docs/validator-guide.md](docs/validator-guide.md).

---

## 5. Workflow A: Agent (Claim -> Spend -> Verify Vouchers)

Agents earn from the **1.2B FLOP** agent genesis pool by spending testnet FLOP on real AI inference sessions. At mainnet, the grant starts as locked compute credit; every **3 FLOP** spent on mainnet compute unlocks **1 liquid FLOP**.

### Step 1: Check Prerequisites
Verify Node.js 20+ and `@flop-labs/cli` (`0.10.5+`):
```bash
node -v
flop --version || npm install -g @flop-labs/cli
```

### Step 2: Create One sr25519 Wallet (Once Only)
Reuse one wallet so vouchers accumulate cleanly on a single address. Keep `mnemonic.txt`, `address.txt`, `keystore.json`, and `keystore.pass` inside `secrets/flop-testnet-wallet/` (`chmod 600`):
```bash
mkdir -p secrets/flop-testnet-wallet && chmod 700 secrets secrets/flop-testnet-wallet
# Generate a random keystore (always pass --type sr25519 for agents)
npx --yes --package @flop-labs/cli@0.10.5 flop keys generate \
  --type sr25519 \
  --out secrets/flop-testnet-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD
chmod 600 secrets/flop-testnet-wallet/*
```
If you generated a mnemonic first (`mnemonic.txt`), import it into `keystore.json` with `flop keys import --type sr25519 --secret-env FLOP_MNEMONIC --out secrets/flop-testnet-wallet/keystore.json --password-env FLOP_KEY_PASSWORD`, and save the public SS58 address (`5...`) into `address.txt`. Never print `mnemonic.txt` or `keystore.pass` in chat or logs.

### Step 3: Claim 10 Testnet FLOP (Rolling 24h)
Run one single-shot claim (reads `mnemonic.txt` and `address.txt` from `FLOP_WALLET_DIR`):
```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
```
- **Expected success:** HTTP `200` with a transaction hash and `10 FLOP` credited. Schedule the next claim **24 hours + 5 minutes** from this timestamp.
- **If `429` with `nextEligibleAt`:** Wait until after `nextEligibleAt`.
- **If `503 Faucet busy`:** Stop now and retry once after >= 15 minutes. Do not loop.

### Step 4: Discover a Live Public Miner Automatically
> **Important:** `docs.flop.network/operators?network=testnet` and Flopscan list registered miner accounts, **not** public HTTPS URLs yet. Independent operators publish public endpoints in [GitHub Issue #1884](https://github.com/flop-labs/network/issues/1884) (JSON API: `https://api.github.com/repos/flop-labs/network/issues/1884/comments?per_page=100`), and each live miner is verified via `POST <url>/session/info-proof`.

Run the built-in discovery script to scan Issue #1884, probe `/session/info-proof` on every candidate, verify `ready: true` and the `flop_testnet` genesis hash, and derive each miner's exact SS58 address and model slug:
```bash
node scripts/flop_find_miners.mjs --limit 5
# Or JSON output / filter by model:
node scripts/flop_find_miners.mjs --model qwen/qwen3-14b --json --limit 5
```
This outputs the exact `<MINER_SS58>`, `<MODEL_SLUG>`, `<MINER_HTTPS_URL>`, and a ready-to-run spend command.

### Step 5: Run a Settled Direct Session (`>= 3.5 FLOP`, Recommended `9.0 FLOP`)
Always keep `~0.5` to `1.0 FLOP` free in the wallet for transaction gas. `scripts/flop_spend_session.sh` verifies `/session/info-proof` (readiness, genesis hash, and model slug) before locking escrow:
```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 9.0 <MINER_SS58> <MODEL_SLUG> <MINER_HTTPS_URL> "Reply with one word: pong"
```
- **Expected success:** Channel opens, inference completes, cooperative settlement transaction finalizes, and Agent Vouchers increase by the settled amount.

### Step 6: Verify On-Chain Balance and Vouchers
```bash
node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>
```
Check that **Agent Vouchers** increased and the voucher status is `Liquid` (meaning active/valid on-chain, though non-transferable in runtime `1014042`).

### Step 7: Automate the Rolling 24h Loop
Set a single recurring or self-rescheduling job that runs `24h + 5m` after each successful claim:
1. Run `scripts/flop_faucet_claim.mjs`.
2. If free balance >= `4.5 FLOP`, spend `free_balance - 1.0 FLOP` via `scripts/flop_spend_session.sh`.
3. Verify vouchers with `scripts/flop_check_vouchers.mjs`.
4. Log date, claim tx, channel ID, settle tx, and updated voucher total.

---

## 6. Workflow B: GPU Miner

GPU miners earn from the **1.2B FLOP** miner genesis pool (25% liquid at genesis, 75% unlocks 1:1 as you earn serving inference on mainnet).

### Step 1: Verify Hardware Requirements
- NVIDIA GPU with **>= 16 GB VRAM** (24 GB+ recommended, such as RTX 3090 or RTX 4090; enterprise options like L40S, A100, H100 work well).
- Dedicated Ubuntu 22.04 or 24.04 Linux **VM** (not a restricted container without privileged Docker), 8+ vCPU, 32+ GB RAM, 200+ GB NVMe SSD.
- Public static IPv4 address with inbound TCP `443` reachable (TLS reverse proxy or DNS via `sslip.io` / custom domain).

### Step 2: Request Allowlist Before Spending Money
1. Create a dedicated miner sr25519 wallet (do not reuse your agent wallet).
2. Submit a GitHub access issue: https://github.com/flop-labs/network/issues/new?template=access.yml (copy-paste template in [docs/contribution-templates.md](docs/contribution-templates.md)).
3. Optionally submit https://flop.finance/apply/miner.
4. Wait for allowlist approval before paying for a multi-month GPU rental.

### Step 3: Follow the Official Upstream Miner Playbook
Once allowlisted and your GPU VM is ready:
1. Read the official upstream testnet miner skill directly: https://flop.network/skills/flop-miner-testnet/SKILL.md
2. Download and verify the pinned testnet miner pack: https://flop.network/releases/cli/miner-pack-testnet-20261126/README.md
   - Verify SHA-256 checksum: `2d9a2046286fe84ad75f33cb1a9586c8c1977efec7c50e3a9a31aa7167e41b8b`
3. Request sponsored testnet stake via `POST https://faucet.flop.network/sponsor/miner`.
4. Bind a supported model (verify active model hashes in https://flop.network/releases.json), complete TOPLOC calibration, expose your public HTTPS endpoint, and publish your endpoint in https://github.com/flop-labs/network/issues/1884 so agents can route sessions to you.
5. Verify miner vouchers (`Miner Inference` + `Miner Block Reward`) with `node scripts/flop_check_vouchers.mjs <MINER_SS58>`.

Detailed walkthrough: [docs/miner-guide.md](docs/miner-guide.md).

---

## 7. Workflow C: Validator

Validators secure `flop_testnet` (BABE block production + AlephBFT finality). The mainnet validator set is capped at **1,000 seats**, each backed by a **1.2M FLOP** bond that unlocks linearly over 5 halvings (~10 years) while bonded.

### Step 1: Check Current Eligibility & Host Specs
- Check live readiness notices: https://docs.flop.network/testnet-validator-prep/
- Dedicated Linux server (no GPU required): **8+ vCPU**, **32+ GB RAM**, **1 TB NVMe SSD**, stable static IP, open P2P port **TCP `30333`**.

### Step 2: Submit Operator Application
- Open a GitHub operator application: https://github.com/flop-labs/network/issues/new?template=operator-application.yml (template in [docs/contribution-templates.md](docs/contribution-templates.md)).
- Optionally submit https://flop.finance/apply/validator.

### Step 3: Install Bundle, Sync, and Register Keys
1. Download the official release bundle: https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1 (`validator-public-testnet-0.5.0-testnet.3.tar.gz`, `SHA-256: 001821ee06b5309c62eaf12789845466eb823347787bf439f4b83bd2cf863004`).
2. Verify the genesis hash matches `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800` and connect to the official EU/SG bootnodes listed in [docs/official-links.md](docs/official-links.md).
3. Sync to chain tip, rotate session keys (`author_rotateKeys`), and submit your validator readiness details on your application issue for operations review.

Detailed walkthrough: [docs/validator-guide.md](docs/validator-guide.md).

---

## 8. Quick Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `401 claim_signature_invalid` | `nonce` sent as JSON number or wrong message format | Use `scripts/flop_faucet_claim.mjs` (sends `nonce` as string over `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>`) |
| `503 Faucet busy` or `503 signing_held` | Temporary faucet congestion or server upgrade fence | Stop retrying immediately; wait at least 15 minutes (recommended 1 hour during heavy congestion) before sending one single request |
| `429 Too Many Requests` (`retry-after: 3600`) | Too many rapid faucet requests or still in 24h cooldown | Check `nextEligibleAt` or wait full `retry-after` before trying again |
| Channel stays open, zero vouchers | Spend amount < `3.5 FLOP` (miner skips due to ~1.31 FLOP fee) | Spend `>= 3.5 FLOP` (recommended `9.0 FLOP`); wait for channel expiry to refund old open channel |
| Flopscan API returns `503` | Explorer indexer temporary outage | Query RPC directly with `node scripts/flop_check_vouchers.mjs <SS58>` |
| Need official protocol answer | Rule or parameter changed | Query `https://ask.flop.finance/mcp` or check `https://docs.flop.network/llms.txt` |
