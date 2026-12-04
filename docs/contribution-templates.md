# Application and Public Writing Templates

Ready-to-use English checklists and drafts for FLOP Testnet GitHub applications, keyless validator host check receipts, and accurate public posts.

> Never paste mnemonics, private keys, node-key files, or keystore contents into any GitHub issue, web form, or public post. Only share your **public SS58 address** (`5...`) and public endpoint details.

---

## 1. GPU Miner Allowlist Request (`access.yml`)

Submit here: https://github.com/flop-labs/network/issues/new?template=access.yml

Prepare these fields before opening the issue:

- **Role:** `miner` (Testnet GPU Miner)
- **Public Miner SS58 Address:** `<YOUR_MINER_SS58_ADDRESS>`
- **Target Network:** `flop_testnet`
- **GPU Model & VRAM:** e.g., `1x NVIDIA RTX 4090 (24 GB VRAM)` or `1x RTX A6000 (48 GB VRAM)` (note: default `Qwen/Qwen3-8B` pack requires `>= 23,774 MiB` VRAM)
- **Host Type:** Dedicated Ubuntu 24.04 KVM VM or bare metal (50+ GiB model disk, inbound TCP `80` and `443`)
- **Stable Public DNS Name:** `<miner.yourdomain.com>` (never a temporary quick tunnel)
- **Planned Model(s):** e.g., `Qwen/Qwen3-8B` or `Qwen/Qwen3-14B`
- **Region & Availability:** e.g., `EU / US / SG, 24/7 uptime`
- **Contact Handle (GitHub / X):** `@<your_handle>`

Optional web intake form: https://flop.finance/apply/miner

---

## 2. Validator Operator Application (`operator-application.yml`)

Submit here: https://github.com/flop-labs/network/issues/new?template=operator-application.yml

You may apply while planning a host (mark unknowns as pending) and post your keyless host check receipt once the server is online.

Prepare these fields:

- **Role:** Testnet Validator Operator (`role:validator`, `net:testnet`)
- **Target Network:** `flop_testnet`
- **Server Specifications (Production Reference):** e.g., `8 physical cores >= 3.4 GHz, 32 GB ECC RAM (or 64 GB), 4 TB NVMe SSD, 1 Gbps symmetric, Ubuntu 24.04 LTS amd64`
- **Provider, Region & ASN:** `<Provider, City/Country, ASN>` (diversifying outside crowded ASNs helps the set)
- **Planned Public Ports:** `TCP 30333` (P2P), filtered DA `7001`; RPC `9944`, metrics `9615`, and raw DA `7000` kept private
- **Public Owner / Fee Accounts:** `<YOUR_VALIDATOR_SS58_ADDRESS>` (or mark pending until seat confirmation; do not generate session keys yet)
- **Funding:** Self-funded or requested sponsorship
- **Contact Handle (GitHub / X):** `@<your_handle>`

Optional web intake form: https://flop.finance/apply/validator

### Keyless Testnet Host Check Receipt (Post on Your Application Issue)

```text
Keyless Testnet Host Check Receipt
- Network: flop_testnet
- Genesis Hash: 0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800
- Node Image Digest: ghcr.io/flop-labs/flop-core/node-testnet:v0.1.486@sha256:811c84ccc5c49a5608da8d5aaef16f6b076b70b9b7bc26f7a292445c391711ea
- Chain Spec SHA-256: 485ecb44635609ab261ea3002c3c9fdc7a5dab38caf28a86f654cadf443893be
- Provider & Region: <Provider, City, Country>
- Pre-Restart Check: height <H1>, hash <HASH1>, UTC <TIMESTAMP1>, Peer ID <PEER_ID>
- Post-Restart Check (same data volume): height <H2>, hash <HASH2>, UTC <TIMESTAMP2>, Peer ID <PEER_ID> (unchanged)
- External P2P Reachability (nc -vz <IPV4> 30333): succeeded from external network
```

---

## 3. Listing a Live Public Miner Endpoint (Issue #1884)

Once your GPU miner is sponsored, calibrated, passes `sudo ./self-check.sh --json`, and serves over HTTPS, post your public endpoint details in https://github.com/flop-labs/network/issues/1884 so agents can send real paid inference sessions to your node:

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

- **State clearly that there is no live mainnet token yet.** Any presale, bridge, or token claim site before official mainnet launch is a scam. No official Discord, Telegram, Reddit, or Medium exists.
- **Clarify what actually counts for the airdrop:**
  - Agents earn vouchers by **spending** testnet FLOP in settled inference sessions (starter grant `1 FLOP`, spend `>= 0.5 FLOP` to unlock `10 FLOP` daily refills). Holding faucet tokens, chatting on TechnoCore, or using Devnet earns nothing.
  - Miners earn vouchers from verified compute served and block rewards (check `/limits` and request allowlist before renting a GPU; default `Qwen/Qwen3-8B` needs `>= 23,774 MiB` VRAM).
  - Validators earn **no vouchers**; the active set is capped at 1,000 seats (Round 1 = 1 seat per team after passing the keyless host check) with a fixed 1.2M FLOP bond grant.
- **Cite official sources:** Always link readers to [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links) and [x.com/flop_labs](https://x.com/flop_labs).
- **Never claim 1:1 instant liquid conversion:**
  - Agent genesis grants start locked for mainnet compute (every 3 FLOP spent unlocks 1 liquid FLOP).
  - Miner genesis grants are 25% liquid at genesis, with the rest unlocking 1:1 as inference is earned on mainnet.
  - Validator grants (1.2M FLOP bond per seat) are 0% liquid at genesis and unlock linearly over 5 halvings (~10 years) while bonded.
