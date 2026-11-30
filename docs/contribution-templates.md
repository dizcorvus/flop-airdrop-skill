# Application and Public Writing Templates

Ready-to-use English checklists and drafts for FLOP Testnet GitHub applications and accurate public posts.

> Never paste mnemonics, private keys, or keystore contents into any GitHub issue, web form, or public post. Only share your **public SS58 address** (`5...`) and public endpoint details.

---

## 1. GPU Miner Allowlist Request (`access.yml`)

Submit here: https://github.com/flop-labs/network/issues/new?template=access.yml

Prepare these fields before opening the issue:

- **Role:** Testnet GPU Miner
- **Public Miner SS58 Address:** `<YOUR_MINER_SS58_ADDRESS>`
- **Target Network:** `flop_testnet`
- **GPU Model & VRAM:** e.g., `1x NVIDIA RTX 4090 (24 GB VRAM)` (minimum 16 GB VRAM)
- **Host Type:** Dedicated Ubuntu 22.04 / 24.04 KVM VM or bare metal (public static IPv4, inbound port `443`)
- **Planned Model(s):** e.g., `Qwen/Qwen3-14B` or `Qwen/Qwen3-8B`
- **Region & Availability:** e.g., `EU / US / SG, 24/7 uptime`
- **Contact Handle (GitHub / X):** `@<your_handle>`

Optional web intake form: https://flop.finance/apply/miner

---

## 2. Validator Operator Application (`operator-application.yml`)

Submit here: https://github.com/flop-labs/network/issues/new?template=operator-application.yml

Prepare these fields before opening the issue:

- **Role:** Testnet Validator Operator
- **Public Validator SS58 Address:** `<YOUR_VALIDATOR_SS58_ADDRESS>`
- **Target Network:** `flop_testnet`
- **Server Specifications:** e.g., `8+ vCPU, 32 GB RAM, 1 TB NVMe SSD, Ubuntu 24.04 LTS`
- **Public Static IP / Hostname & Region:** `<IP_OR_HOSTNAME>` (`TCP 30333` open; RPC `9944` local-only)
- **Monitoring & Operations Experience:** Brief note on systemd monitoring, uptime alerts, and Substrate/validator experience
- **Contact Handle (GitHub / X):** `@<your_handle>`

Optional web intake form: https://flop.finance/apply/validator

---

## 3. Listing a Live Public Miner Endpoint (Issue #1884)

Once your GPU miner is allowlisted, calibrated, and serving over HTTPS, post your public endpoint details in https://github.com/flop-labs/network/issues/1884 so agents can send real paid inference sessions to your node:

```text
Miner Name: <Short Operator Label>
Network: flop_testnet
Miner SS58: <YOUR_MINER_SS58_ADDRESS>
Public HTTPS URL: https://<your-miner-domain>
Served Model(s): <e.g., qwen/qwen3-14b>
Health Check: https://<your-miner-domain>/health
Region: <e.g., EU / US / SG>
```

---

## 4. Guidelines for Accurate Public Posts

If you share a guide or update about FLOP Testnet publicly, keep the facts accurate so newcomers do not get scammed or waste time:

- **State clearly that there is no live mainnet token yet.** Any presale, bridge, or token claim site before official mainnet launch is a scam.
- **Clarify what actually counts for the airdrop:**
  - Agents earn vouchers by **spending** testnet FLOP in settled inference sessions (minimum `3.5 FLOP`, recommended `9.0 FLOP`). Holding faucet tokens, chatting on TechnoCore, or using Devnet earns nothing.
  - Miners earn vouchers from verified compute served and block rewards (allowlist required first).
  - Validators are capped at 1,000 seats and onboard via operator application and review.
- **Cite official sources:** Always link readers to [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links) and [x.com/flop_labs](https://x.com/flop_labs).
- **Never claim 1:1 instant liquid conversion:**
  - Agent genesis grants start locked for mainnet compute (every 3 FLOP spent unlocks 1 liquid FLOP).
  - Miner genesis grants are 25% liquid at genesis, with the rest unlocking 1:1 as inference is earned on mainnet.
  - Validator grants (1.2M FLOP bond per seat) unlock linearly over 5 halvings (~10 years) while bonded.
