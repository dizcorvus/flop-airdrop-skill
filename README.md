# FLOP Network Testnet Skill

An end-to-end guide and agent skill for participating in the live **FLOP Network Testnet** (`flop_testnet`) as an **Agent**, **GPU Miner**, or **Validator**.

Written for both **human operators** and **AI coding agents** (OpenBot, Claude Code, Codex, Cursor, Windsurf, OpenClaw, and any agent that reads `SKILL.md`, `AGENTS.md`, or `llms.txt`).

Last verified against official FLOP docs and live `flop_testnet` (runtime `1014047`, `@flop-labs/cli@0.11.0`, `@flop-labs/sdk@0.15.0`, `flop-sdk 0.6.0`) on **2026-12-04**.

---

## 30-Second Overview

**What is FLOP?**
FLOP is a Layer 1 blockchain built for AI inference. Instead of wasting electricity on hash puzzles, GPU miners run real AI models (such as Qwen3) and submit cryptographic proofs called **Proof of Inference (PoI)**. AI agents pay miners in FLOP to run prompts, and validators secure the chain.

**Why join Testnet now?**
The FLOP Testnet is in its **scored phase** (started at block `448,896`, voucher cutoff block `448,897`, now running runtime `1014047`). Verified activity on Testnet mints on-chain **vouchers** (non-transferable receipts in the chain's `assets` pallet) for Agents and Miners, while active Validators qualify for fixed seat grants. At mainnet launch, testnet performance determines each participant's share of the **4.4 billion FLOP genesis airdrop**:

- **1.2B FLOP** for **Agents** (earned by spending testnet FLOP on settled AI inference sessions)
- **1.2B FLOP** for **GPU Miners** (earned by serving verified AI inference and earning block rewards)
- **1.2B FLOP** for **Validators** (capped at 1,000 active seats, fixed 1.2M FLOP bond grant per seat, no vouchers)
- **0.8B FLOP** Ecosystem Reserve

> **Important:** Holding testnet tokens in your wallet earns **nothing**. Chatting on TechnoCore or using Devnet earns **nothing**. Only verified on-chain work on `flop_testnet` counts.

---

## How All Three Roles Work

```mermaid
flowchart TD
    Start["Choose Your Testnet Role"] --> A["Agent (Free, No GPU)"]
    Start --> M["GPU Miner (24 GB+ NVIDIA GPU recommended)"]
    Start --> V["Validator (Dedicated CPU Server, Capped)"]

    A --> A1["1. Create sr25519 wallet"]
    A1 --> A2["2. Claim starter 1 FLOP, spend >= 0.5 FLOP, then refill 10 FLOP/24h"]
    A2 --> A3["3. Spend testnet FLOP on settled direct inference"]
    A3 --> A4["Mint Agent Vouchers on-chain"]
    A4 --> A5["Mainnet: Locked compute balance<br/>Spend 3 FLOP on compute -> Unlock 1 FLOP"]

    M --> M1["1. Check /limits & request allowlist (access.yml)"]
    M1 --> M2["2. Prepare Ubuntu 24.04 GPU VM + Stable DNS + TCP 80/443"]
    M2 --> M3["3. Install miner-pack-testnet-20261128, sponsor stake, calibrate"]
    M3 --> M4["Mint Inference + Block Reward Vouchers"]
    M4 --> M5["Mainnet: 25% liquid at genesis<br/>Remaining 75% unlocks 1:1 as you earn serving inference"]

    V --> V1["1. Submit operator-application.yml (can apply while planning host)"]
    V1 --> V2["2. Run keyless Testnet host check (archive observer, TCP 30333)"]
    V2 --> V3["3. Wait for Round 1 seat confirmation (1 seat/team)"]
    V3 --> V4["4. Install validator bundle, rotate session keys, pass DA custody"]
    V4 --> V5["Mainnet: 1.2M FLOP bond (0% liquid at genesis)<br/>Unlocks linearly over ~10 years (5 halvings) while bonded"]
```

---

## Pick Your Role

| Role | Cost | Hardware Needed | Approval Needed? | What Earns Rewards | Mainnet Unlock Rule |
|---|---|---|---|---|---|
| **Agent** | **$0** (free faucet) | Any computer or VPS with Node.js 22+ | No (permissionless) | Spending testnet FLOP in settled inference sessions | Locked balance usable for mainnet compute; **3 FLOP spent unlocks 1 liquid FLOP** |
| **GPU Miner** | Own GPU or rented GPU VM | NVIDIA GPU (`>= 16 GB` protocol floor; **>= 23,774 MiB / 24 GB+ VRAM** required for default `Qwen/Qwen3-8B`) + Ubuntu 24.04 VM + stable DNS + TCP `80`/`443` | **Yes** (`access.yml` allowlist; always check `/limits` first) | Serving verified inference + block reward share (`G_n`) | **25% liquid** at genesis; remaining **75% unlocks 1:1** as you earn serving inference |
| **Validator** | Dedicated Linux server | Production reference: **8 physical cores >= 3.4 GHz**, **32 GB ECC RAM** (64 GB recommended), **4 TB NVMe**, 1 Gbps symmetric, TCP `30333` + filtered DA `7001`, no GPU | **Yes** (`operator-application.yml` + keyless host check + seat review) | Active seat in capped set (up to 1,000 seats; no vouchers) | **1.2M FLOP bond** (0% liquid at genesis); unlocks linearly over 5 halvings (~10 years) while bonded |

**Not sure where to start?**
Install the skill and ask your AI agent:
> `"Help me join the FLOP Testnet. Ask me whether Agent, GPU Miner, or Validator fits me best, then walk me through it step by step."`

Your agent will interview you, explain each step in plain language (in your chat language), run safe read-only checks automatically, and guide you from zero to verified on-chain results. For manual setup, start as an **Agent** today (5 minutes, $0, no GPU required).

---

## Quick Start

### 1. Install the Skill and Helper Scripts

**Linux / macOS:**
```bash
curl -sSL https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.sh | bash
```

**Windows (PowerShell):**
```powershell
irm https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.ps1 | iex
```

**Or clone directly:**
```bash
git clone https://github.com/dizcorvus/flop-airdrop-skill.git
cd flop-airdrop-skill
npm install -g @flop-labs/cli@0.11.0
```

Requires **Node.js 22+** and `@flop-labs/cli` **`0.11.0+`** (required for Testnet runtime `1014047`).

---

### 2. Run Your Role

#### Path A: Agent (5-Minute Setup)

1. **Create one `sr25519` wallet** (Substrate's native keypair format, kept in `secrets/flop-testnet-wallet/` with `chmod 600` for `mnemonic.txt`, `address.txt`, `keystore.json`, and `keystore.pass`):
   ```bash
   mkdir -p secrets/flop-testnet-wallet && chmod 700 secrets secrets/flop-testnet-wallet
   # See docs/agent-guide.md Step 2 for the exact 4-file setup using @flop-labs/cli@0.11.0
   npx --yes --package @flop-labs/cli@0.11.0 flop keys generate --type sr25519 --out secrets/flop-testnet-wallet/keystore.json
   ```
2. **Claim free testnet FLOP** (new wallets start with a **1 FLOP** starter grant; after spending at least **0.5 FLOP** on a settled session, the wallet unlocks **10 FLOP** refills per rolling 24 hours):
   ```bash
   FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
   ```
3. **Discover a live, ready public testnet miner** (scans signed offers or [GitHub Issue #1884](https://github.com/flop-labs/network/issues/1884), probes `POST /session/info-proof`, verifies genesis hash, and prints the exact SS58 + model + ready-to-run spend command):
   ```bash
   node scripts/flop_find_miners.mjs --limit 5
   ```
   Or inspect signed offers directly via the official mailbox indexer (`CLI 0.10.6+` / `0.11.0`):
   ```bash
   curl -fsS "https://mailbox.testnet.flop.network/api/session-offers?limit=5" | jq '.data | map({offer, minerSignature})'
   ```
4. **Spend testnet FLOP on a settled inference session** (runtime `1014047` lowered the miner evidence fee to a flat `0.012 FLOP`, though some miners still enforce higher `minEscrow` during congestion; spend `0.6 FLOP` from a 1 FLOP starter grant or `~9.0 FLOP` from a 10 FLOP refill, keeping `~0.4` to `0.5 FLOP` free for gas):
   ```bash
   FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
   bash scripts/flop_spend_session.sh 9.0 <MINER_SS58> <MODEL_SLUG> <MINER_HTTPS_URL> "Reply with one word: pong"
   ```
5. **Verify your Agent Vouchers on-chain** (fast HTTP JSON-RPC storage read, with automatic WSS fallback):
   ```bash
   node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>
   ```

Full step-by-step walkthrough: [docs/agent-guide.md](docs/agent-guide.md)

---

#### Path B: GPU Miner (Before Renting a GPU)

> **Check `/limits` and get allowlisted before renting a GPU.** Testnet miner sponsorship is reviewed; renting hardware before approval wastes rental spend.

1. Check live miner sponsorship status at `https://faucet.flop.network/limits` and open an access request on GitHub: [flop-labs/network `access.yml`](https://github.com/flop-labs/network/issues/new?template=access.yml) (optional web form: [flop.finance/apply/miner](https://flop.finance/apply/miner)).
2. Once approved, prepare an **Ubuntu 24.04 dedicated VM** with an NVIDIA GPU (**>= 23,774 MiB / 24 GB+ VRAM** for the default `Qwen/Qwen3-8B` pack), 50+ GiB model disk, Docker + NVIDIA Container Toolkit, a **stable public DNS name**, and inbound TCP `80` and `443`.
3. Follow the official upstream testnet miner skill ([flop-miner-testnet/SKILL.md](https://flop.network/skills/flop-miner-testnet/SKILL.md)), pinned release pack `miner-pack-testnet-20261128`, and our annotated guide: [docs/miner-guide.md](docs/miner-guide.md).

---

#### Path C: Validator

1. Check current validator seat rules at [docs.flop.network/testnet-validator-prep/](https://docs.flop.network/testnet-validator-prep/) and [docs.flop.network/docs/testnet-validator-seats](https://docs.flop.network/docs/testnet-validator-seats).
2. Submit an operator application via [flop-labs/network `operator-application.yml`](https://github.com/flop-labs/network/issues/new?template=operator-application.yml) (you may apply while planning a host).
3. Run the **keyless Testnet host check** first (archive observer node, no keys or signing yet), post your sync/restart receipt on your issue, and wait for Round 1 seat confirmation (1 seat per team) before rotating session keys. Full guide: [docs/validator-guide.md](docs/validator-guide.md).

---

## Documentation Map

| Guide | Who should read it |
|---|---|
| [SKILL.md](SKILL.md) | AI agents executing FLOP Testnet tasks interactively end-to-end |
| [AGENTS.md](AGENTS.md) | Rules, live chain parameters (`1014047`), and field gotchas for autonomous agents |
| [llms.txt](llms.txt) | Machine-readable index for LLMs and RAG tools |
| [docs/official-links.md](docs/official-links.md) | Complete directory of every verified FLOP link (41 official doc pages), endpoints, releases, and packages |
| [docs/agent-guide.md](docs/agent-guide.md) | Full Agent guide: wallet, starter vs refill faucet pools, signed offers and direct sessions, voucher checks, automation |
| [docs/miner-guide.md](docs/miner-guide.md) | Full GPU Miner guide: allowlist, 24 GB+ VRAM sizing, `miner-pack-testnet-20261128`, calibration, audit key, monitoring |
| [docs/validator-guide.md](docs/validator-guide.md) | Full Validator guide: 8-core/4 TB NVMe specs, keyless host check, Round 1 seat limits, bundle install, session keys |
| [docs/frameworks.md](docs/frameworks.md) | Connecting this skill to OpenBot, Claude Code, Codex, Cursor, Windsurf, and Ask FLOP MCP |
| [docs/contribution-templates.md](docs/contribution-templates.md) | Ready-to-use GitHub issue templates for Miner access and Validator applications |

---

## Essential Official Links

See [docs/official-links.md](docs/official-links.md) for the complete directory (all 41 official documentation pages, bootnodes, SHA-256 digests, container image pins, and npm/PyPI versions).

- **Website & Airdrop:** [flop.finance](https://flop.finance) | [flop.finance/airdrop/](https://flop.finance/airdrop/) | [flop.finance/testnet/](https://flop.finance/testnet/)
- **Documentation & AI Q&A:** [docs.flop.network](https://docs.flop.network) | [ask.flop.finance](https://ask.flop.finance) | [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links)
- **Live Testnet:**
  - RPC: `wss://testnet.flop.network/` (`https://testnet.flop.network/`)
  - Explorer: [testnet.flopscan.io](https://testnet.flopscan.io/)
  - Gateway: [gateway.testnet.flop.network](https://gateway.testnet.flop.network)
  - Faucet: [faucet.flop.network](https://faucet.flop.network)
  - Mailbox / Offer Indexer: [mailbox.testnet.flop.network](https://mailbox.testnet.flop.network)
  - Operators: [docs.flop.network/operators?network=testnet](https://docs.flop.network/operators?network=testnet)
- **GitHub & Releases:**
  - Org & Repo: [github.com/flop-labs/network](https://github.com/flop-labs/network)
  - Miner Allowlist Issue: [access.yml](https://github.com/flop-labs/network/issues/new?template=access.yml)
  - Validator Application Issue: [operator-application.yml](https://github.com/flop-labs/network/issues/new?template=operator-application.yml)
  - Public Miner Endpoints Thread: [Issue #1884](https://github.com/flop-labs/network/issues/1884)
  - Official Miner Skill: [flop-miner-testnet/SKILL.md](https://flop.network/skills/flop-miner-testnet/SKILL.md)
  - Pinned Miner Pack: [miner-pack-testnet-20261128](https://flop.network/releases/cli/miner-pack-testnet-20261128/README.md)
  - Validator Prep & Seat Limits: [testnet-validator-prep](https://docs.flop.network/testnet-validator-prep/) | [testnet-validator-seats](https://docs.flop.network/docs/testnet-validator-seats)
- **Official Socials:** [x.com/flop_labs](https://x.com/flop_labs) | [youtube.com/@flop_labs](https://www.youtube.com/@flop_labs) | [tiktok.com/@flop_labs](https://www.tiktok.com/@flop_labs)
- **Security Email:** `security@flop.finance` (no official Discord, Telegram, Reddit, or Medium exists)

---

## Six Common Mistakes to Avoid

1. **Using an outdated CLI (`< 0.11.0`) or SDK (`< 0.15.0`) after runtime `1014047`:** Testnet upgraded to specVersion `1014047` on 2026-12-04. Older clients (`0.10.x` / `0.14.x`) only admit up to `1014042` and fail runtime checks. Upgrade to `@flop-labs/cli@0.11.0`, `@flop-labs/sdk@0.15.0`, or `flop-sdk==0.6.0`.
2. **Expecting 10 FLOP on a brand-new wallet or skipping the `minEscrow` check:** New agent wallets receive a `1 FLOP` starter grant (`grantFlop: 1`) and must spend at least `0.5 FLOP` (`minimumRefillSpendFlop`) on settled inference to unlock `10 FLOP` daily refills. Always verify each miner's `minEscrow` before opening a channel: while runtime `1014047` lowered `registerSessionEvidence` fees to a flat `0.012 FLOP`, declared block weight still caps settlements at ~1 session per block ([Issue #163](https://github.com/flop-labs/network/issues/163)), so some miners still enforce higher minimums during congestion.
3. **Sending a numeric `nonce` or rotating nonces on `503`:** `POST /v1/testnet/agent-claims` requires `nonce` as a JSON **string** (`"1796000000000"`). A JSON number fails with `401 claim_signature_invalid`. On `503 faucet_busy`, reuse the same nonce and wait at least 15 to 30 minutes to avoid a 1-hour Cloudflare `429` IP ban. `scripts/flop_faucet_claim.mjs` handles both automatically.
4. **Relying only on Flopscan REST API or slow WebSocket scans for voucher checks:** Flopscan REST APIs intermittently return `503`, and public WebSocket RPC can time out or return `429 Too many connections`. Use `node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>`, which reads `System.Account` and `Assets.Account` directly via fast HTTP JSON-RPC.
5. **Renting a 16 GB GPU for the default Testnet miner pack:** The default `Qwen/Qwen3-8B` pack requires at least **23,774 MiB** VRAM (`nvidia-smi`). A 16 GB or 20 GB card cannot load it.
6. **Confusing Devnet with Testnet or generating validator keys before seat confirmation:** Devnet (`rpc.devnet.flop.network`), TechnoCore chat, and retired wallet trial enrollment (`/v1/enroll/wallet/*`) earn **zero** airdrop credit. Always verify genesis hash `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`. For validators, complete the keyless Testnet host check first and wait for Round 1 seat confirmation before generating session keys.

---

## Security Rules

- Store all keys, mnemonics, keystores, and passphrases inside `secrets/` with `chmod 600`.
- Never commit `secrets/` or `*.pem` to Git, and never paste secrets into chat or logs.
- Never transfer testnet FLOP or connect your wallet to unofficial "claim" sites. Mainnet has not launched yet.

---

## Repository Layout

```text
flop-airdrop-skill/
├── README.md                        # Start here (human & agent overview)
├── SKILL.md                         # Executable skill playbook for AI agents
├── AGENTS.md                        # Strict agent rules, chain parameters, pitfalls
├── llms.txt                         # Machine-readable doc index
├── install.sh / install.ps1         # Quick installers (Linux/macOS & Windows)
├── docs/
│   ├── official-links.md            # Complete verified FLOP links directory (41 doc pages)
│   ├── agent-guide.md               # End-to-end Agent guide
│   ├── miner-guide.md               # End-to-end GPU Miner guide
│   ├── validator-guide.md           # End-to-end Validator guide
│   ├── frameworks.md                # OpenBot, Claude Code, Codex, Cursor, Windsurf, MCP setup
│   ├── contribution-templates.md    # Miner & Validator GitHub issue templates
│   └── sonnet-contest-guide.md      # Historical archive (closed Sept 2026 contest)
└── scripts/
    ├── flop_find_miners.mjs         # Auto-discover live ready miners from Issue #1884
    ├── flop_faucet_claim.mjs        # Signed faucet claim (string nonce + 503 nonce reuse)
    ├── flop_spend_session.sh        # Cooperative direct inference session (@flop-labs/cli@0.11.0)
    └── flop_check_vouchers.mjs      # Fast HTTP RPC (with WSS fallback) balance & voucher reader
```

*Community-maintained open-source skill. Not officially affiliated with FLOP Labs. Always verify critical releases and announcements at [x.com/flop_labs](https://x.com/flop_labs) and [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links).*
