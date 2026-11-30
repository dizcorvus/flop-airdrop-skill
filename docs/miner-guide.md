# GPU Miner Guide (End-to-End)

Everything you need to evaluate hardware, get allowlisted, deploy a FLOP Testnet GPU miner, and track your miner vouchers.

## At a Glance

| Item | Details |
|---|---|
| **Cost** | Own NVIDIA GPU, or rent a dedicated cloud GPU VM |
| **Hardware minimum** | NVIDIA GPU with **>= 16 GB VRAM** (24 GB+ recommended: RTX 3090, RTX 4090, L40S, A100, H100) + dedicated Ubuntu 22.04/24.04 VM + public static IPv4 + open port `443` |
| **Approval needed?** | **Yes.** Testnet miner staking requires allowlist approval via [GitHub `access.yml`](https://github.com/flop-labs/network/issues/new?template=access.yml) |
| **How you earn** | Serve verified AI inference (TOPLOC proofs) + earn proportional share of the 75% miner block reward pool weighted by verified compute (`G_n`) |
| **Airdrop pool** | **1.2 billion FLOP** reserved for Miners |
| **Mainnet unlock rule** | **25% liquid** at mainnet genesis; remaining **75% unlocks 1:1** as you earn FLOP serving real inference on mainnet |
| **Official docs** | [Upstream Testnet Miner Skill](https://flop.network/skills/flop-miner-testnet/SKILL.md), [Run a Miner](https://docs.flop.network/docs/run-miner), [Put Your GPU to Work](https://docs.flop.network/docs/run-gpu-provider), [Miner FAQ](https://docs.flop.network/docs/miner-faq), [Miner Economics](https://docs.flop.network/docs/miner-and-validator-economics) |

> **Golden rule before spending money:**
> **Do not rent a cloud GPU until your miner wallet is allowlisted.** Sponsored testnet stake (`POST /sponsor/miner`) requires approval first. If you rent a GPU before getting approved, you pay hourly rental fees while sitting idle.

---

## Plain-English Concepts (Read Once)

- **Proof of Inference (PoI) and TOPLOC:** When an agent sends a prompt, your GPU runs the model through FLOP's `miner-vllm-toploc` container and produces compact activation commitments (TOPLOC proofs). Validators record these hashes on-chain, and challengers randomly audit slices for ~7 days.
- **SOFT vs HARD tiers:** All current testnet miners run in **SOFT** tier (standard NVIDIA GPU, no confidential-computing TEE needed). Provable cheating (swapping a weaker model or faking proofs) triggers up to **100% slashing** of staked bond and identity blacklisting.
- **Two miner vouchers:** Active testnet miners accumulate two separate on-chain voucher assets:
  1. **Miner Inference Voucher** (`0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14`) for verified compute served.
  2. **Miner Block Reward Voucher** (`0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e`) for protocol block reward shares.

---

## Hardware and GPU Selection

FLOP normalizes miner capacity by verified compute throughput (`G_n`) and VRAM floor (**16 GB minimum**).

| GPU Class | VRAM | Good For | Notes |
|---|---|---|---|
| **RTX 3090 / RTX 4090** | 24 GB | Best entry sweet spot for single-GPU testnet miners | Fits 4B, 8B, and 14B models (e.g. `Qwen/Qwen3-8B`, `Qwen/Qwen3-14B`); wide cloud VM availability |
| **L40S / A6000** | 48 GB | Higher concurrency and larger models | Higher hourly rental cost; check utilization vs budget |
| **A100 / H100** | 80 GB | High-throughput and enterprise fleets | Higher throughput (`G_n`), best if you already own capacity or run multi-GPU setups |

**Host requirements (important):**
- **Dedicated VM (KVM) or bare-metal Linux** (Ubuntu 22.04 LTS or 24.04 LTS). Avoid restricted container-only pods that block Docker-in-Docker or custom ports.
- **CPU / RAM / Disk:** 8+ vCPU, 32+ GB RAM, 200+ GB fast NVMe SSD (model weights + Docker images).
- **Network:** Public static IPv4 with inbound **TCP `443`** open so agents can reach your HTTPS endpoint directly.

For independent third-party cloud VM providers (TensorDock, Vast.ai, RunPod, GPU.ai) and FLOP's enterprise hosting partners ([flop.finance/services/](https://flop.finance/services/)), see [docs/official-links.md](official-links.md#8-third-party-gpu-vm-rental-reference-unofficial).

---

## Step-by-Step Checklist

### Step 1: Create a Dedicated Miner Wallet

Always keep your miner wallet separate from your agent wallet:

```bash
mkdir -p secrets/flop-miner-wallet && chmod 700 secrets secrets/flop-miner-wallet
npx --yes --package @flop-labs/cli@0.10.5 flop keys generate \
  --type sr25519 \
  --out secrets/flop-miner-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD
chmod 600 secrets/flop-miner-wallet/keystore.json
npx --yes --package @flop-labs/cli@0.10.5 flop keys inspect secrets/flop-miner-wallet/keystore.json
```

Save the public **SS58 address** (`5...`) and back up the mnemonic offline.

---

### Step 2: Apply for Testnet Miner Allowlist

1. Open a GitHub access request using the official template:
   https://github.com/flop-labs/network/issues/new?template=access.yml
   (See [docs/contribution-templates.md](contribution-templates.md) for a ready-to-paste draft.)
2. Optionally also submit the web intake form:
   https://flop.finance/apply/miner
3. Wait for confirmation on your GitHub issue that your SS58 address is allowlisted for testnet sponsorship.

---

### Step 3: Provision Your GPU VM and Install Docker + NVIDIA Toolkit

Once allowlisted, spin up your Ubuntu 22.04/24.04 GPU VM and verify GPU visibility:

```bash
nvidia-smi
docker --version
docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi
```

All three commands must succeed before installing FLOP miner software.

---

### Step 4: Follow the Official Pinned Miner Pack and Upstream Skill

FLOP Labs maintains an official autonomous testnet miner playbook and pinned release pack. Always check them for the latest container digests and calibration commands:

- **Official Upstream Miner Skill:** https://flop.network/skills/flop-miner-testnet/SKILL.md
- **Pinned Testnet Miner Pack:** https://flop.network/releases/cli/miner-pack-testnet-20261126/README.md
  - Verify tarball SHA-256: `2d9a2046286fe84ad75f33cb1a9586c8c1977efec7c50e3a9a31aa7167e41b8b`
- **Pinned GHCR Images & Decode Policies:** https://flop.network/releases.json

Core sequence from the official miner pack:
1. Download and verify the release tarball checksum.
2. Point the CLI to `wss://testnet.flop.network/` (verify genesis hash `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`).
3. Request sponsored testnet miner stake via `POST https://faucet.flop.network/sponsor/miner` (uses your allowlisted SS58 address).
4. Declare your GPU, bind an approved model hash from `releases.json` (for example `Qwen/Qwen3-8B` or `Qwen/Qwen3-14B`), and run TOPLOC calibration.
5. Start `miner-vllm-toploc` and `miner-worker` via Docker Compose.

---

### Step 5: Expose Public HTTPS and Publish Your Endpoint

Agents need a reachable HTTPS URL to open direct sessions with your miner:

1. Configure TLS on port `443` (Caddy or Nginx + Let's Encrypt, using your own domain or `<ip-with-dashes>.sslip.io`).
2. Test externally from another machine:
   ```bash
   curl -sS https://<YOUR_MINER_DOMAIN>/health
   ```
3. Confirm your miner appears on the live operator registry:
   https://docs.flop.network/operators?network=testnet
4. Post your public SS58 address, HTTPS endpoint, and served model(s) on the community directory thread so agents can send real paid traffic to your node:
   https://github.com/flop-labs/network/issues/1884

---

### Step 6: Run a Self-Test Session and Verify Vouchers

Use a **separate Agent wallet** (not your miner wallet) to send a `9.0 FLOP` direct session to your own miner and confirm end-to-end settlement:

```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 9.0 <YOUR_MINER_SS58> <YOUR_SERVED_MODEL> https://<YOUR_MINER_DOMAIN> "Reply with one word: pong"
```

Then verify your miner's on-chain vouchers directly over RPC:

```bash
node scripts/flop_check_vouchers.mjs <YOUR_MINER_SS58>
```

Check both:
- **Miner Inference Vouchers** (grows as verified sessions settle)
- **Miner Block Reward Vouchers** (grows with protocol miner rewards)

---

## Ongoing Operations and Monitoring

- **Keep software upgraded:** Watch [x.com/flop_labs](https://x.com/flop_labs), [releases.json](https://flop.network/releases.json), and the [Upgrade Guide](https://docs.flop.network/docs/upgrade) for new container digests or runtime upgrades.
- **Monitor `registerSessionEvidence` fee impact:** Ensure your miner wallet holds enough free testnet FLOP to pay on-chain settlement fees (~`1.31 FLOP` per session under [Issue #163](https://github.com/flop-labs/network/issues/163)).
- **Protect uptime and honesty:** Never tamper with model weights or decode policies. Challenge audits stay open for ~7 days and slash up to 100% for provable fraud.

---

## Common Problems and Fixes

| Problem | Cause | Fix |
|---|---|---|
| Sponsor stake request rejected | Wallet not yet allowlisted | Wait for approval on your `access.yml` GitHub issue |
| Docker cannot access GPU | Missing NVIDIA Container Toolkit or container-only cloud pod | Install `nvidia-container-toolkit` or switch to a dedicated KVM GPU VM |
| Agents cannot connect to miner | Port `443` closed or TLS misconfigured | Open firewall TCP `443`, verify `curl https://<domain>/health` from outside the VM |
| Sessions open but never settle | Agent sent `< 3.5 FLOP` or miner lacks gas for `registerSessionEvidence` | Confirm miner has free testnet FLOP for gas; tell agents to send `>= 3.5 FLOP` |
| Calibration fails | Model hash or decode policy mismatch | Pull exact model hash and image digest from `https://flop.network/releases.json` |

Full verified links directory: [docs/official-links.md](official-links.md).
