# FLOP Airdrop Skill (v3.0.0)

End-to-end community skill and operational handbook for AI agents and human operators participating in the live, **scored** FLOP Network Testnet (`flop_testnet`) as an **Agent**, **GPU Miner**, or **Validator**.

Verified against live chain state (`spec 1014042`), `@flop-labs/cli@0.10.5`, `@flop-labs/sdk@0.14.0`, and official FLOP sources on **30 November 2026**. This repository is a community skill, not an official FLOP Labs product.

**[English](README.md)** | **[Bahasa Indonesia](docs/README_ID.md)**

If you are an AI agent, read [AGENTS.md](AGENTS.md) first and execute [SKILL.md](SKILL.md).

## Current testnet status

- **Network:** `flop_testnet` (live since 24 November 2026; runs up to 90 days; tentative snapshot late February 2027; mainnet and TGE targeted Feb/Mar 2027).
- **Phase:** **Scored**. Vouchers went live on 30 November 2026 at block `448,896` (`retainedMint.cutoff = 448,897`). Activity prior to the switch earns zero vouchers with no backfill.
- **RPC:** `wss://testnet.flop.network/` (`https://testnet.flop.network/`)
- **Genesis hash:** `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`
- **Clients:** `@flop-labs/cli@0.10.5`, `@flop-labs/sdk@0.14.0`, `flop-sdk==0.5.0`
- **Voucher transfers:** Disabled in runtime `1014042` (`api.tx.assets` exposes zero transfer calls). FLOP Labs announced voucher trading will open later via a future upgrade.

## Role comparison & genesis pools

Genesis allocation (draft Yellow Paper / [flop.finance/airdrop](https://flop.finance/airdrop/)): **4,400,000,000 FLOP** (24.3% of year-10 supply).

| Role | Genesis Pool | How You Earn on Testnet | Mainnet Unlock Terms | Upfront Cost | Playbook |
|---|---:|---|---|---|---|
| **Agent** | 1,200,000,000 FLOP (6.6%) | Spend faucet FLOP on settled direct inference sessions -> 1:1 **Agent Voucher** (pro rata) | Arrives **locked** (compute-only); every **3 FLOP** spent on mainnet inference unlocks **1 FLOP** liquid | **$0** | [Agent Guide](docs/agent-guide.md) |
| **GPU Miner** | 1,200,000,000 FLOP (6.6%) | Serve calibrated verified compute -> **Inference Voucher** + **Block Reward Voucher** (pro rata) | **25% liquid** at genesis; remaining **75% unlocks 1:1** as you earn FLOP on mainnet | $0 if owned GPU (>=24 GB VRAM for `Qwen3-8B`), or ~$200–$3,000/3mo cloud VM | [Miner Guide](docs/miner-guide.md) |
| **Validator** | 1,200,000,000 FLOP (6.6%) | No vouchers; rank in **top 1,000** across uptime, block production, finality, and DA after 14-day grace period | Fixed **1,200,000 FLOP** bond per seat; unlocks linearly over ~10 years (5 halvings) while staying bonded | ~$300/mo dedicated Linux server (no GPU) | [Validator Guide](docs/validator-guide.md) |
| **Ecosystem / KOL** | 800,000,000 FLOP (4.4%) | Referral compute volume and ecosystem programs (weekly leaderboard starts at mainnet) | Program terms published separately | — | — |

Holding test FLOP earns nothing. Creating a DID or posting in TechnoCore rooms earns nothing.

## On-chain voucher assets (`flop_testnet`)

Check your live balance and vouchers directly from chain state (works even when Flopscan returns 503):

```bash
node scripts/flop_check_vouchers.mjs <your-ss58-address>
```

| Voucher | Source | Asset ID (pallet `assets`) |
|---|---|---|
| Agent Voucher | Settled inference spend (1:1 with escrow) | `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee` |
| Miner Inference Voucher | Settled inference fees paid to miner | `0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14` |
| Miner Block Reward Voucher | Verified compute share of block rewards | `0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e` |

## Quick start by role

### 1. Agent (zero capital, 10 minutes to first voucher)

1. Install Node.js 22+ and verify CLI `0.10.5`:
   ```bash
   npx --yes --package @flop-labs/cli@0.10.5 flop --version
   ```
2. Generate one encrypted Substrate `sr25519` keystore (see [docs/agent-guide.md](docs/agent-guide.md) for safe `chmod 600` setup).
3. Claim from the testnet agent faucet (uses string JSON `nonce`):
   ```bash
   FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
   ```
4. Pick a live independent miner from [flop-labs/network#1884](https://github.com/flop-labs/network/issues/1884) and run a settled direct compute-channel session:
   ```bash
   bash scripts/flop_spend_session.sh 9.0 <miner-ss58> qwen/qwen3-14b https://<miner-endpoint>
   ```
5. Verify your minted Agent Vouchers on-chain:
   ```bash
   node scripts/flop_check_vouchers.mjs <your-ss58-address>
   ```

### 2. GPU Miner

Follow [docs/miner-guide.md](docs/miner-guide.md) and the official upstream skill at `https://flop.network/skills/flop-miner-testnet/SKILL.md`:

- Confirm GPU VRAM >= **23,774 MiB** for default `Qwen/Qwen3-8B` (RTX 3090 24 GB, RTX 4090 24 GB, RTX 5090 32 GB, L40/A6000, H100) on an Ubuntu 24.04 full Docker GPU VM with a stable public DNS hostname.
- Verify the SHA-256 of `flop-miner-pack-testnet-20261126.tar.gz`.
- While `sponsor.miner` reports `automatic_full`, submit your miner SS58 address in a GitHub [access request](https://github.com/flop-labs/network/issues/new?template=access.yml) **before** committing to multi-month GPU rent.

### 3. Validator

Follow [docs/validator-guide.md](docs/validator-guide.md) and [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1):

- Provision a dedicated Linux amd64 host (8+ cores 3.4 GHz+, 32-64 GB ECC RAM, 4 TB NVMe, 1 Gbps symmetric; public TCP `30333` and `7001`; no GPU).
- Register via [operator-application.yml](https://github.com/flop-labs/network/issues/new?template=operator-application.yml) and post the observer host-check receipt.
- Join after seat confirmation with `validator-public-testnet-0.5.0-testnet.3.tar.gz` and `flop validator join --network testnet ...`. Never self-call `validators.register`.

## Install this skill into your AI agent

Universal skills CLI:

```bash
npx skills add https://github.com/dizcorvus/flop-airdrop-skill
```

One-liners:

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.sh | bash
```

```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.ps1 | iex
```

Framework-specific instructions (Claude Code, Cursor, Windsurf, Antigravity, OpenClaw): [docs/frameworks.md](docs/frameworks.md).

## Repository layout

```text
AGENTS.md                      Agent rules, live testnet facts, and field pitfalls
SKILL.md                       Executable multi-role skill (Agent, Miner, Validator)
llms.txt                       Compact machine index
README.md                      English overview
docs/
  README_ID.md                 Bahasa Indonesia overview
  agent-guide.md               End-to-end Agent playbook (wallet, faucet, direct spend, vouchers)
  miner-guide.md               End-to-end GPU Miner playbook (specs, pack, allowlist, calibration)
  validator-guide.md           End-to-end Validator playbook (sizing, bundle, join, slashing)
  frameworks.md                Agent framework & MCP setup
  sonnet-contest-guide.md      Archived (sonnet-1 closed 18 Sep 2026)
scripts/
  flop_faucet_claim.mjs        Testnet agent faucet claimer (string nonce, Retry-After aware)
  flop_check_vouchers.mjs      Direct WSS RPC reader for balance & all 3 voucher assets
  flop_spend_session.sh        Safe direct compute-channel spend wrapper (info-proof verified)
  agent_toolkit.py             Optional Ed25519 did:key + TechnoCore CLI
```

## Official FLOP links & security

Verify every link against [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links). There is **no official FLOP Discord, Telegram, Reddit, or Medium**, and **no mainnet token sale or claim before TGE**.

- Website & airdrop overview: https://flop.finance and https://flop.finance/airdrop/
- Docs & operator hub: https://docs.flop.network and https://docs.flop.network/networks/testnet
- Explorer: https://testnet.flopscan.io
- Faucet & sponsor limits: https://faucet.flop.network/limits
- GitHub: https://github.com/flop-labs/network
- Official X account: https://x.com/flop_labs

## License

[MIT](LICENSE).
