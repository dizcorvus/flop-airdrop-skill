---
name: flop-airdrop-skill
description: Interactive onboarding guide and end-to-end execution skill for participating in the live FLOP Network Testnet (flop_testnet) as an Agent, GPU Miner, or Validator. Helps users pick the right role, explains concepts in plain language, and guides them step-by-step through wallet setup, faucet claims, settled inference sessions, on-chain voucher checks, GPU miner allowlisting and deployment, and validator onboarding.
---

# FLOP Network Testnet Skill

Use this skill whenever the user wants to learn about, join, set up, automate, or troubleshoot participation on the **FLOP Network Testnet** (`flop_testnet`) to earn on-chain testnet airdrop vouchers or qualify for a validator seat.

---

## 1. Interactive Onboarding Protocol (Start Here)

Act as a clear, patient, hands-on guide. Do **not** dump every command at once.

1. **Match the user's language and experience level:**
   - Reply in whatever language the user writes to you (English, Indonesian, etc.). Keep explanations plain and jargon-free.
   - Briefly explain technical terms in one simple sentence the first time they appear (for example: `sr25519` wallet, SS58 `5...` address, compute channel, on-chain voucher, TOPLOC proof, allowlist, keyless host check).
2. **If the user has not chosen a role yet, ask them first:**
   Present a short comparison of the three Testnet roles and ask which one they want to start with:
   - **Agent (Recommended for beginners):** Free ($0), no GPU needed, starts in 5 minutes. You claim free testnet FLOP from the faucet (`1 FLOP` starter grant, then `10 FLOP` per 24h after spending `>= 0.5 FLOP`) and spend it on settled AI inference sessions to mint **Agent Vouchers**.
   - **GPU Miner:** Requires an NVIDIA GPU (`>= 16 GB` protocol floor; **>= 23,774 MiB / 24 GB+ VRAM** for the default Testnet `Qwen/Qwen3-8B` pack) on a dedicated Ubuntu 24.04 VM with a stable public DNS name and open TCP `80`/`443`, plus sponsorship approval (`access.yml`). Earns **Miner Inference** and **Miner Block Reward Vouchers**.
   - **Validator:** Requires a dedicated Linux CPU server (production reference: 8 physical cores >= 3.4 GHz, 32 GB ECC RAM with 64 GB recommended, 4 TB NVMe, no GPU), operator application (`operator-application.yml`), a passing keyless Testnet host check, and Round 1 seat confirmation (1 seat per team). Capped at 1,000 mainnet seats with a fixed 1.2M FLOP bond grant (no vouchers).
3. **Walk through one step at a time:**
   - State what the current step does and why it matters in 1 to 2 sentences.
   - If you have shell access and the step is safe and reversible (checking Node.js, checking live `/limits` or RPC health, verifying on-chain vouchers), run it for the user and summarize the result clearly.
   - If the user runs commands themselves, give **one** exact copy-paste command and tell them what success looks like.
   - Confirm each step succeeded before advancing to the next step.
4. **Pause and confirm before paid or public actions:**
   - Always ask the user before renting a paid cloud GPU or server, posting a GitHub issue, submitting an external form, or changing remote firewall settings.

---

## 2. Quick Context Check

Before taking any action, verify these ground-truth network parameters (verified 2026-12-04):

| Parameter | Live Testnet Value |
|---|---|
| Network | `flop_testnet` (scored phase active since block `448,896`, voucher cutoff `448,897`) |
| Runtime Spec | `1014047` (session evidence fee upgrade; requires `@flop-labs/cli@0.11.0`, `@flop-labs/sdk@0.15.0`, or `flop-sdk==0.6.0`) |
| Genesis Hash | `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800` |
| RPC (HTTP / WebSocket) | `https://testnet.flop.network/` / `wss://testnet.flop.network/` |
| Gateway | `https://gateway.testnet.flop.network` (9 live models; wallet trial enrollment retired) |
| Faucet | `https://faucet.flop.network` (`1 FLOP` starter, `10 FLOP` refill / 24h after `>= 0.5 FLOP` spend; 55M daily cap) |
| Mailbox / Offer Indexer | `https://mailbox.testnet.flop.network` (`GET /api/session-offers`) |
| Explorer | `https://testnet.flopscan.io/` |
| Agent Voucher Asset ID | `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee` |
| Miner Inference Voucher Asset ID | `0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14` |
| Miner Block Reward Voucher Asset ID | `0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e` |

Full official URL directory: [docs/official-links.md](docs/official-links.md).

---

## 3. Hard Rules (Never Violate)

1. **Protect secrets:** Keep mnemonics, keystores, passphrases, and private keys strictly inside `secrets/` with file mode `600`. Never print them in chat, logs, tool arguments, or git commits. To verify a secret file exists, run `ls -l`, never `cat`.
2. **Testnet only for airdrop credit:** Never run airdrop workflows against Devnet (`rpc.devnet.flop.network`) or TechnoCore chat. Neither mints testnet vouchers. Wallet trial enrollment (`/v1/enroll/wallet/*`) is retired on Devnet and Testnet.
3. **Pin runtime-compatible packages:** Testnet runtime `1014047` requires `@flop-labs/cli@0.11.0+`, `@flop-labs/sdk@0.15.0+`, or `flop-sdk>=0.6.0` on Node.js 22+ (Python 3.10+). Versions `0.10.x` / `0.14.x` stop at runtime `1014042`.
4. **Never spam the faucet and reuse nonces on `503`:** `POST /v1/testnet/agent-claims` enforces a rolling 24-hour cooldown and Cloudflare rate limits. Send one request per run. On `503 faucet_busy` or `503 signing_held`, reuse the exact same pending nonce (`pending-nonce.txt`) and wait at least 15 to 30 minutes before the next single attempt.
5. **Stringify `nonce`:** The faucet JSON payload requires `nonce` as a **string** (`String(Date.now())`), signed over the exact 150-byte string `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>`. Numeric JSON nonces fail with `401 claim_signature_invalid`.
6. **Check miner `minEscrow` and leave gas:** Runtime `1014047` lowered `registerSessionEvidence` to a flat `0.012 FLOP`, but declared block weight still limits the chain to ~2 evidence calls (~1 settled session) per block ([Issue #163](https://github.com/flop-labs/network/issues/163)). Always inspect a miner's `minEscrow` (or spend `0.6 FLOP` from a 1 FLOP starter grant / `~9.0 FLOP` from a 10 FLOP refill) and leave `~0.4` to `0.5 FLOP` free for transaction gas.
7. **Verify vouchers directly on RPC:** Read `System.Account` and `Assets.Account` via `scripts/flop_check_vouchers.mjs` (fast HTTP JSON-RPC default with WSS fallback). Do not rely solely on Flopscan REST APIs.
8. **Verify approval before spending real money:** For GPU miners, check `https://faucet.flop.network/limits` and confirm allowlist approval via `access.yml` before renting a GPU VM. For validators, pass the keyless Testnet host check and wait for Round 1 seat confirmation before generating session keys.

---

## 4. Role Router

Once the user chooses a role (or if they already named one), guide them step-by-step through the matching workflow below:

- **Agent** (free, no GPU, immediate start) -> Follow **Section 5** and [docs/agent-guide.md](docs/agent-guide.md).
- **GPU Miner** (NVIDIA GPU, 24 GB+ VRAM for default 8B pack, sponsorship approval) -> Follow **Section 6** and [docs/miner-guide.md](docs/miner-guide.md).
- **Validator** (dedicated CPU server, capped 1,000 seats, keyless host check + seat review) -> Follow **Section 7** and [docs/validator-guide.md](docs/validator-guide.md).

---

## 5. Workflow A: Agent (Claim -> Spend -> Verify Vouchers)

Agents earn from the **1.2B FLOP** agent genesis pool by spending testnet FLOP on settled AI inference sessions. At mainnet, the grant starts as locked compute credit; every **3 FLOP** spent on mainnet compute unlocks **1 liquid FLOP**.

### Step 1: Check Prerequisites
Verify Node.js 22+ and `@flop-labs/cli` (`0.11.0+`):
```bash
node -v
flop --version || npm install -g @flop-labs/cli@0.11.0
```

### Step 2: Create One sr25519 Wallet (Once Only)
Reuse one wallet so vouchers accumulate cleanly on a single address. Keep `mnemonic.txt`, `address.txt`, `keystore.json`, and `keystore.pass` inside `secrets/flop-testnet-wallet/` (`chmod 600`):
```bash
mkdir -p secrets/flop-testnet-wallet && chmod 700 secrets secrets/flop-testnet-wallet
# Generate a random keystore (always pass --type sr25519 for agents)
npx --yes --package @flop-labs/cli@0.11.0 flop keys generate \
  --type sr25519 \
  --out secrets/flop-testnet-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD
chmod 600 secrets/flop-testnet-wallet/*
```
If you generated a mnemonic first (`mnemonic.txt`), import it into `keystore.json` with `flop keys import --type sr25519 --secret-env FLOP_MNEMONIC --out secrets/flop-testnet-wallet/keystore.json --password-env FLOP_KEY_PASSWORD`, and save the public SS58 address (`5...`) into `address.txt`. Never print `mnemonic.txt` or `keystore.pass` in chat or logs.

### Step 3: Claim Free Testnet FLOP (Starter -> Refill)
Check live pools at `GET https://faucet.flop.network/limits`, then run one single-shot claim (reads `mnemonic.txt` and `address.txt` from `FLOP_WALLET_DIR`, and automatically saves/reuses `pending-nonce.txt` on `503`):
```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
```
- **New wallet (`ordinaryStarter`):** Grants **1 FLOP**. Spend at least **0.5 FLOP** (`minimumRefillSpendFlop`) on a settled session to unlock daily refills.
- **Refill wallet (`refill`):** Grants **10 FLOP** per rolling 24 hours (`rolloverRequiresSpend: true`). Schedule the next claim **24 hours + 2 to 5 minutes** from this timestamp.
- **If `429` with `retryAfterSeconds`:** Wait until `now + retryAfterSeconds + 2 minutes`.
- **If `503 faucet_busy` or `503 signing_held`:** Stop now and retry once after 15 to 30 minutes reusing the saved nonce. Do not loop.

### Step 4: Discover a Live Public Miner or Signed Offer
You have two paths to pick a miner:

**Option 1: Signed offers via the official mailbox indexer (recommended when offers are posted)**
```bash
# Inspect live signed offers
curl -fsS "https://mailbox.testnet.flop.network/api/session-offers?limit=5" | jq '.data | map({offer, minerSignature})'

# Validate offers for a specific miner and model without a wallet (CLI 0.11.0)
npx --yes --package @flop-labs/cli@0.11.0 flop --network testnet --output agent session offers \
  --indexer https://mailbox.testnet.flop.network \
  --miner <MINER_SS58> --model-hash <MODEL_HASH> --precision <PRECISION> --max-flop 9.0
```
Community offer feed alternative (also referenced in FLOP docs): `https://flopmesh.com`.

**Option 2: Auto-discover opted-in public HTTPS endpoints from Issue #1884**
```bash
node scripts/flop_find_miners.mjs --limit 5
# Or filter by model / JSON output:
node scripts/flop_find_miners.mjs --model qwen/qwen3-14b --json --limit 5
```
This probes `POST <url>/session/info-proof`, verifies `ready: true` and the `flop_testnet` genesis hash, and prints `<MINER_SS58>`, `<MODEL_SLUG>`, `<MINER_HTTPS_URL>`, and a ready-to-run spend command.

### Step 5: Run a Settled Direct Session
Leave `~0.4` to `0.5 FLOP` free in the wallet for transaction gas. For a 10 FLOP refill, spend `min(10.0, floor((freeFlop - 0.5) * 100) / 100)` (around `9.0` to `9.5 FLOP`). For a 1 FLOP starter grant, spend `0.55` to `0.6 FLOP` on a miner whose `minEscrow <= 0.5 FLOP`. `scripts/flop_spend_session.sh` verifies `/session/info-proof` before locking escrow and uses `@flop-labs/cli@0.11.0`:
```bash
# Direct force-open (default)
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 9.0 <MINER_SS58> <MODEL_SLUG> <MINER_HTTPS_URL> "Reply with one word: pong"

# Or require a signed miner offer (--via offer)
FLOP_VIA=offer FLOP_INDEXER_URL=https://mailbox.testnet.flop.network \
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 9.0 <MINER_SS58> <MODEL_SLUG> <MINER_HTTPS_URL> "Reply with one word: pong"
```
- **Expected success:** Channel opens, inference completes, cooperative settlement transaction finalizes (`cooperative: true`), and Agent Vouchers increase 1:1 with the settled escrow.

### Step 6: Verify On-Chain Balance and Vouchers
```bash
node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>
```
Verify `specVersion: 1014047`, free FLOP balance, and updated **Agent** voucher total.

### Step 7: Automate the Rolling 24h Loop
Use a state-machine schedule:
- **Normal (after claim + spend succeed):** `once` at `T_claim + 24h + 2m`.
- **Retry (on `503` or pending spend):** `interval` every **30 minutes** (one request per run, reusing pending nonce) until both claim and spend finish.
- **Cooldown (on `429`):** `once` at `now + retryAfterSeconds + 2m`.

---

## 6. Workflow B: GPU Miner

GPU miners earn from the **1.2B FLOP** miner genesis pool (25% liquid at genesis, 75% unlocks 1:1 as you earn serving inference on mainnet).

### Step 1: Verify Hardware Requirements
- NVIDIA GPU: **>= 16 GB VRAM** protocol floor, but the default Testnet `Qwen/Qwen3-8B` pack requires at least **23,774 MiB** as reported by `nvidia-smi` (`>= 24 GB` card like RTX 3090, RTX 4090, A6000, L40S, A100, or H100). A 16 GB or 20 GB card cannot load the default 8B pack and must use a smaller verified model.
- Dedicated **Ubuntu 24.04** Linux **VM** (or bare metal; not a restricted container pod), 8+ vCPU, 32+ GB RAM, 50+ GiB free model disk (200+ GB NVMe recommended for images + weights).
- **Stable public DNS name** pointing to a public IPv4 with inbound **TCP `80` and `443`** open for the included Caddy TLS sidecar (or your own TLS origin / named tunnel with a fixed hostname; never use a quick tunnel whose URL changes on restart).

### Step 2: Check `/limits` and Request Allowlist Before Spending Money
1. Create a dedicated miner `sr25519` wallet (separate from your agent wallet).
2. Inspect live miner sponsorship status at `https://faucet.flop.network/limits`.
3. Open a GitHub access request: https://github.com/flop-labs/network/issues/new?template=access.yml (draft in [docs/contribution-templates.md](docs/contribution-templates.md)) and optionally submit https://flop.finance/apply/miner.
4. Wait for approval confirmation before paying for a multi-month GPU rental.

### Step 3: Follow the Official Upstream Miner Playbook (`miner-pack-testnet-20261128`)
Once approved and your GPU VM is ready:
1. Read the official upstream testnet miner skill directly: https://flop.network/skills/flop-miner-testnet/SKILL.md
2. Download and verify the pinned testnet release pack (`miner-pack-testnet-20261128`):
   - README: https://flop.network/releases/cli/miner-pack-testnet-20261128/README.md
   - Verify tarball SHA-256: `c9e65333869be734290b843a5acf59392472e367da64516fbec5db9ae4120a68`
   - Pinned container images (`v0.1.603`): https://flop.network/releases.json
3. Let sponsorship register the miner and post locked stake (never call `registerMiner` manually). Keep the worker running through the 64 calibration jobs and `hwCalibration.acceptBenchmarkBurst` (after >= 600 blocks).
4. Back up `/opt/flop-miner/audit-keys/evidence.key` once (never replace it), verify readiness with `sudo ./self-check.sh --json`, and publish your public endpoint in https://github.com/flop-labs/network/issues/1884.
5. Verify miner vouchers (`MinerInferenceFee` + `MinerBlockReward`) with `node scripts/flop_check_vouchers.mjs <MINER_SS58>`. Before dismantling a rented VM, retire on-chain with `sudo ./retire.sh`.

Detailed walkthrough: [docs/miner-guide.md](docs/miner-guide.md).

---

## 7. Workflow C: Validator

Validators secure `flop_testnet` (BABE block production + AlephBFT finality, 100-member finality committee). The mainnet validator set is capped at **1,000 seats**, each backed by a fixed **1.2M FLOP** bond grant (**0% liquid at genesis**, unlocking linearly over 5 halvings / ~10 years while bonded). **Validators earn no vouchers.**

### Step 1: Check Current Seat Rules and Host Specs
- Read live readiness and seat limits:
  - https://docs.flop.network/testnet-validator-prep/
  - https://docs.flop.network/docs/testnet-validator-seats
- Production reference host (no GPU): Linux `amd64`, **8 physical cores >= 3.4 GHz**, **32 GB ECC RAM** (64 GB recommended), **4 TB enterprise NVMe**, **1 Gbps symmetric**, Node.js 24+, Docker Engine 28+, Docker Compose, `flock`, public **TCP `30333`** (P2P) + **filtered DA `7001`** (keep RPC `9944`, metrics `9615`, raw DA `7000` private).
- Round one allows **1 seat per team**, confirmed one at a time after passing the keyless host check. Choosing a provider/ASN not already crowded in the set helps placement.

### Step 2: Submit Operator Application
- Open a GitHub operator application: https://github.com/flop-labs/network/issues/new?template=operator-application.yml (you may apply while planning a host; template in [docs/contribution-templates.md](docs/contribution-templates.md)).

### Step 3: Pass the Keyless Testnet Host Check First (No Keys Yet)
1. Download `flop_testnet-918abd58fb16306b.raw.json` from [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1) and verify SHA-256 `485ecb44635609ab261ea3002c3c9fdc7a5dab38caf28a86f654cadf443893be`.
2. Run the pinned keyless archive observer container (`ghcr.io/flop-labs/flop-core/node-testnet:v0.1.486@sha256:811c84ccc5c49a5608da8d5aaef16f6b076b70b9b7bc26f7a292445c391711ea`) with RPC on `127.0.0.1:9944` and P2P on `0.0.0.0:30333`.
3. Verify genesis hash, synced finalized block hash matching `testnet.flop.network`, stable `system_localPeerId` across `docker restart`, and external TCP `30333` reachability. Post the receipt on your GitHub issue.
4. **Wait for seat confirmation** before generating session keys or signing. Once confirmed, stop the observer container, deploy the approved validator bundle, rotate session keys (`author_rotateKeys`), and complete DA custody activation.

Detailed walkthrough: [docs/validator-guide.md](docs/validator-guide.md).

---

## 8. Quick Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Runtime compatibility error / unsupported spec `1014047` | CLI `< 0.11.0` or SDK `< 0.15.0` / Python SDK `< 0.6.0` | Upgrade to `@flop-labs/cli@0.11.0`, `@flop-labs/sdk@0.15.0`, or `flop-sdk==0.6.0` |
| `401 claim_signature_invalid` | `nonce` sent as JSON number or wrong template | Use `scripts/flop_faucet_claim.mjs` (string `nonce` over `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>`) |
| `503 faucet_busy` or `503 signing_held` | Faucet queue saturated or signing fence active | Stop immediately; keep the same pending nonce and retry once after 15 to 30 minutes |
| `429 Too Many Requests` (`ip_cooldown` or `retry-after: 3600`) | Inside 24h rolling cooldown or Cloudflare rate limit | Wait `retryAfterSeconds + 2 minutes`; never run rapid retry loops |
| Channel stays open or `ACK_TIMEOUT` / `TOPLOC background publication exhausted` | Escrow below miner's `minEscrow` or block evidence weight saturation (~2 calls/block under `#163`) | Check signed offer `minEscrow` / recent settled txs on Flopscan; wait for congestion to ease and use a healthy miner |
| `check-vouchers` WebSocket timeout or HTTP `429 Too many connections` | Public WSS RPC saturated or heavy `entries()` scan | Use `node scripts/flop_check_vouchers.mjs <SS58>`, which reads storage keys directly over HTTP JSON-RPC |
| Miner fails to load default `Qwen/Qwen3-8B` | GPU has `< 23,774 MiB` VRAM (16 GB or 20 GB card) | Use a 24 GB+ VRAM GPU or bind a smaller verified Testnet model |
| Need official protocol answer | Rule or parameter changed | Query `https://ask.flop.finance/mcp` or check `https://docs.flop.network/llms.txt` |
