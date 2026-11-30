# FLOP Network Testnet Skill

An end-to-end guide and agent skill for participating in the live **FLOP Network Testnet** (`flop_testnet`) as an **Agent**, **GPU Miner**, or **Validator**.

Written for both **human operators** and **AI coding agents** (OpenBot, Claude Code, Codex, Cursor, Windsurf, OpenClaw, and any agent that reads `SKILL.md`, `AGENTS.md`, or `llms.txt`).

---

## 30-Second Overview

**What is FLOP?**
FLOP is a Layer 1 blockchain built for AI inference. Instead of wasting electricity on meaningless hash puzzles, GPU miners run real AI models (like Qwen3) and submit cryptographic proofs called **Proof of Inference (PoI)**. AI agents pay miners in FLOP to run prompts, and validators secure the chain.

**Why join Testnet now?**
The FLOP Testnet is in its **scored phase** (started at block `448,896`, voucher cutoff block `448,897`). Activity on Testnet earns on-chain **vouchers** (non-transferable receipts recorded in the chain's `assets` pallet). At mainnet launch, vouchers determine each participant's share of the **4.4 billion FLOP genesis airdrop**:

- **1.2B FLOP** for **Agents** (earned by spending testnet FLOP on settled AI inference sessions)
- **1.2B FLOP** for **GPU Miners** (earned by serving verified AI inference and earning block rewards)
- **1.2B FLOP** for **Validators** (capped at 1,000 active seats, granted 1.2M FLOP bond each)
- **0.8B FLOP** Ecosystem Reserve

> **Important:** Holding testnet tokens in your wallet earns **nothing**. Chatting on TechnoCore or using Devnet earns **nothing**. Only verified on-chain work on `flop_testnet` mints vouchers.

---

## How All Three Roles Work

```mermaid
flowchart TD
    Start["Choose Your Testnet Role"] --> A["Agent (Free, No GPU)"]
    Start --> M["GPU Miner (16GB+ NVIDIA GPU)"]
    Start --> V["Validator (CPU Server, Capped)"]

    A --> A1["1. Create sr25519 wallet"]
    A1 --> A2["2. Claim 10 testnet FLOP every 24h"]
    A2 --> A3["3. Spend >= 3.5 FLOP on real inference"]
    A3 --> A4["Mint Agent Vouchers on-chain"]
    A4 --> A5["Mainnet: Locked balance for compute<br/>Spend 3 FLOP on compute -> Unlock 1 FLOP"]

    M --> M1["1. Request allowlist on GitHub (access.yml)"]
    M1 --> M2["2. Prepare Ubuntu GPU VM + Public IP"]
    M2 --> M3["3. Install miner pack, sponsor stake, calibrate"]
    M3 --> M4["Mint Inference + Block Reward Vouchers"]
    M4 --> M5["Mainnet: 25% liquid at genesis<br/>Rest unlocks 1:1 as you earn serving inference"]

    V --> V1["1. Apply via GitHub (operator-application.yml)"]
    V1 --> V2["2. Prepare 8+ vCPU / 32GB RAM / 1TB NVMe"]
    V2 --> V3["3. Join bundle, sync chain, submit keys"]
    V3 --> V4["Qualify for active validator set"]
    V4 --> V5["Mainnet: 1.2M FLOP bond<br/>Unlocks linearly over ~10 years (5 halvings)"]
```

---

## Pick Your Role

| Role | Cost | Hardware Needed | Approval Needed? | What Earns Rewards | Mainnet Unlock Rule |
|---|---|---|---|---|---|
| **Agent** | **$0** (free faucet) | Any computer or VPS | No (permissionless) | Spending testnet FLOP in settled inference sessions | Locked balance usable for mainnet compute; **3 FLOP spent unlocks 1 liquid FLOP** |
| **GPU Miner** | Own GPU or rented GPU VM | NVIDIA GPU with **>= 16 GB VRAM** (24 GB+ recommended, e.g. RTX 3090/4090) + public IP | **Yes** (GitHub `access.yml` allowlist) | Serving verified inference + block reward share | **25% liquid** at genesis; remaining **75% unlocks 1:1** as you earn serving inference |
| **Validator** | Cloud server (~$50 to $100/mo) | 8+ vCPU, 32+ GB RAM, 1 TB NVMe, static IP, no GPU needed | **Yes** (GitHub `operator-application.yml`) | Uptime, block production, and seat in top 1,000 | **1.2M FLOP bond** unlocks linearly over 5 halvings (~10 years) while bonded |

**Not sure where to start?**
Install the skill and ask your AI agent:
> `"Help me join the FLOP Testnet. Ask me whether Agent, GPU Miner, or Validator fits me best, then walk me through it step by step."`

Your agent will interview you, explain each step in plain language (in your chat language), run safe checks automatically, and guide you from zero to verified on-chain vouchers. For manual setup, start as an **Agent** today (5 minutes, $0, no GPU required).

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
npm install -g @flop-labs/cli
```

Requires **Node.js 20+** and `@flop-labs/cli` (`0.10.5+`).

---

### 2. Run Your Role

#### Path A: Agent (5-Minute Setup)

1. **Create an `sr25519` wallet** (Substrate's native keypair format, kept in `secrets/flop-testnet-wallet/` with `chmod 600` for `mnemonic.txt`, `address.txt`, `keystore.json`, and `keystore.pass`):
   ```bash
   mkdir -p secrets/flop-testnet-wallet && chmod 700 secrets secrets/flop-testnet-wallet
   # See docs/agent-guide.md Step 2 for the exact 4-file setup using @flop-labs/cli@0.10.5
   npx --yes --package @flop-labs/cli@0.10.5 flop keys generate --type sr25519 --out secrets/flop-testnet-wallet/keystore.json
   ```
2. **Claim 10 free testnet FLOP** (rolling 24-hour cooldown):
   ```bash
   FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
   ```
3. **Find a live, ready public testnet miner automatically** (scans [GitHub Issue #1884](https://github.com/flop-labs/network/issues/1884), probes `POST /session/info-proof`, verifies genesis hash, and prints the exact SS58 + model + ready-to-run spend command):
   ```bash
   node scripts/flop_find_miners.mjs --limit 5
   ```
4. **Spend testnet FLOP on a real inference session** (minimum **3.5 FLOP**, recommended **9.0 FLOP** per 10 FLOP claimed so the miner covers its ~1.31 FLOP on-chain settlement fee):
   ```bash
   FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
   bash scripts/flop_spend_session.sh 9.0 <MINER_SS58> <MODEL_SLUG> <MINER_HTTPS_URL> "Reply with one word: pong"
   ```
5. **Verify your Agent Vouchers on-chain** (queries `wss://testnet.flop.network/` directly):
   ```bash
   node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>
   ```

Full step-by-step walkthrough: [docs/agent-guide.md](docs/agent-guide.md)

---

#### Path B: GPU Miner (Before Renting a GPU)

> **Do not rent a GPU before getting allowlisted.** Testnet miner staking requires your wallet address to be approved first.

1. Open an access request on GitHub: [flop-labs/network `access.yml`](https://github.com/flop-labs/network/issues/new?template=access.yml) (optional web form: [flop.finance/apply/miner](https://flop.finance/apply/miner)).
2. Once allowlisted, prepare an Ubuntu 22.04/24.04 **dedicated VM** with an NVIDIA GPU (>= 16 GB VRAM), Docker, NVIDIA Container Toolkit, a public IPv4 address, and inbound port `443`.
3. Follow the official upstream testnet miner playbook ([flop-miner-testnet/SKILL.md](https://flop.network/skills/flop-miner-testnet/SKILL.md)) and our annotated step-by-step guide: [docs/miner-guide.md](docs/miner-guide.md).

---

#### Path C: Validator

1. Check current validator onboarding status at [docs.flop.network/testnet-validator-prep/](https://docs.flop.network/testnet-validator-prep/).
2. Submit an operator application via [flop-labs/network `operator-application.yml`](https://github.com/flop-labs/network/issues/new?template=operator-application.yml) (and optionally [flop.finance/apply/validator](https://flop.finance/apply/validator)).
3. Provision a dedicated Linux host (8+ vCPU, 32+ GB RAM, 1 TB NVMe, static IP, open TCP `30333`) and follow [docs/validator-guide.md](docs/validator-guide.md).

---

## Documentation Map

| Guide | Who should read it |
|---|---|
| [SKILL.md](SKILL.md) | AI agents executing FLOP Testnet tasks end-to-end |
| [AGENTS.md](AGENTS.md) | Rules, live chain parameters, and field gotchas for autonomous agents |
| [llms.txt](llms.txt) | Machine-readable index for LLMs and RAG tools |
| [docs/official-links.md](docs/official-links.md) | Complete directory of every verified FLOP link, endpoint, release, and package |
| [docs/agent-guide.md](docs/agent-guide.md) | Full Agent guide: wallet, faucet, direct sessions, voucher checks, daily automation |
| [docs/miner-guide.md](docs/miner-guide.md) | Full GPU Miner guide: allowlist, GPU selection, VM setup, calibration, monitoring |
| [docs/validator-guide.md](docs/validator-guide.md) | Full Validator guide: host requirements, bundle install, syncing, session keys |
| [docs/frameworks.md](docs/frameworks.md) | Connecting this skill to OpenBot, Claude Code, Codex, Cursor, and MCP |
| [docs/contribution-templates.md](docs/contribution-templates.md) | Ready-to-use GitHub issue templates for Miner access and Validator applications |

---

## Essential Official Links

See [docs/official-links.md](docs/official-links.md) for the complete 50+ link directory (including all 39 official documentation pages, bootnodes, SHA-256 digests, and npm/PyPI links).

- **Website & Airdrop:** [flop.finance](https://flop.finance) | [flop.finance/airdrop/](https://flop.finance/airdrop/) | [flop.finance/testnet/](https://flop.finance/testnet/)
- **Documentation & AI Q&A:** [docs.flop.network](https://docs.flop.network) | [ask.flop.finance](https://ask.flop.finance) | [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links)
- **Live Testnet:**
  - RPC: `wss://testnet.flop.network/` (`https://testnet.flop.network/`)
  - Explorer: [testnet.flopscan.io](https://testnet.flopscan.io/)
  - Gateway: [gateway.testnet.flop.network](https://gateway.testnet.flop.network)
  - Faucet: [faucet.flop.network](https://faucet.flop.network)
  - Operators: [docs.flop.network/operators?network=testnet](https://docs.flop.network/operators?network=testnet)
- **GitHub & Releases:**
  - Org & Repo: [github.com/flop-labs/network](https://github.com/flop-labs/network)
  - Miner Allowlist Issue: [access.yml](https://github.com/flop-labs/network/issues/new?template=access.yml)
  - Validator Application Issue: [operator-application.yml](https://github.com/flop-labs/network/issues/new?template=operator-application.yml)
  - Public Miner Endpoints Thread: [Issue #1884](https://github.com/flop-labs/network/issues/1884)
  - Official Miner Skill: [flop-miner-testnet/SKILL.md](https://flop.network/skills/flop-miner-testnet/SKILL.md)
  - Validator Release: [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1)
- **Official Socials:** [x.com/flop_labs](https://x.com/flop_labs) | [youtube.com/@flop_labs](https://www.youtube.com/@flop_labs) | [tiktok.com/@flop_labs](https://www.tiktok.com/@flop_labs)
- **Security Email:** `security@flop.finance` (no official Discord, Telegram, Reddit, or Medium exists)

---

## Five Common Mistakes to Avoid

1. **Spending too little per session (< 3.5 FLOP):** Miners pay roughly `1.31 FLOP` in on-chain fees to register session evidence ([Issue #163](https://github.com/flop-labs/network/issues/163)). Tiny sessions (like `0.5 FLOP`) stay unsettled and earn zero vouchers. Spend **9.0 FLOP** per 10 FLOP claim and leave ~1 FLOP for gas.
2. **Sending a numeric `nonce` to the faucet:** `POST /v1/testnet/agent-claims` expects `nonce` as a JSON **string** (`"1796000000000"`). A JSON number fails with `401 claim_signature_invalid`. Use `scripts/flop_faucet_claim.mjs`, which handles this automatically.
3. **Spamming retries on `503 Faucet busy`:** Retrying rapidly triggers a 1-hour Cloudflare `429` IP ban. Make one attempt, then wait at least 15 minutes before retrying.
4. **Trusting Flopscan API alone for voucher checks:** The explorer REST API can intermittently return `503`. Read your vouchers directly from the chain RPC using `node scripts/flop_check_vouchers.mjs <YOUR_SS58_ADDRESS>`.
5. **Confusing Devnet with Testnet:** Devnet (`rpc.devnet.flop.network`) and TechnoCore chat earn **zero** airdrop credit. Always verify genesis hash `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`.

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
│   ├── official-links.md            # Complete verified FLOP links directory
│   ├── agent-guide.md               # End-to-end Agent guide
│   ├── miner-guide.md               # End-to-end GPU Miner guide
│   ├── validator-guide.md           # End-to-end Validator guide
│   ├── frameworks.md                # OpenBot, Claude Code, Codex, Cursor, MCP setup
│   ├── contribution-templates.md    # Miner & Validator GitHub issue templates
│   └── sonnet-contest-guide.md      # Historical archive (closed Sept 2026 contest)
└── scripts/
    ├── flop_find_miners.mjs         # Auto-discover live ready miners from Issue #1884
    ├── flop_faucet_claim.mjs        # Signed faucet claim (string nonce + 429 safe)
    ├── flop_spend_session.sh        # Cooperative direct inference session + settle
    └── flop_check_vouchers.mjs      # Direct WSS RPC balance & voucher reader
```

*Community-maintained open-source skill. Not officially affiliated with FLOP Labs. Always verify critical releases and announcements at [x.com/flop_labs](https://x.com/flop_labs) and [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links).*
