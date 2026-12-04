# GPU Miner Guide (End-to-End)

Everything you need to evaluate hardware, get sponsorship approval, deploy a FLOP Testnet GPU miner with the current pinned pack, and track your miner vouchers.

Verified against [flop-miner-testnet/SKILL.md](https://flop.network/skills/flop-miner-testnet/SKILL.md), [flop.network/releases.json](https://flop.network/releases.json), and live `flop_testnet` runtime **`1014047`** on **2026-12-04**.

## At a Glance

| Item | Details |
|---|---|
| **Cost** | Own NVIDIA GPU, or rent a dedicated cloud GPU VM |
| **Hardware minimum** | Protocol floor **16 GB VRAM**, but default Testnet `Qwen/Qwen3-8B` requires **>= 23,774 MiB (`24 GB+`)** as reported by `nvidia-smi`; dedicated **Ubuntu 24.04** VM, 50+ GiB model disk, **stable public DNS name**, inbound TCP **`80` and `443`** |
| **Approval needed?** | **Yes.** Testnet miner sponsorship is reviewed; check `https://faucet.flop.network/limits` and request allowlist via [GitHub `access.yml`](https://github.com/flop-labs/network/issues/new?template=access.yml) |
| **How you earn** | Serve verified AI inference (TOPLOC proofs) + earn proportional share of the 75% miner block reward pool weighted by verified compute (`G_n`) |
| **Airdrop pool** | **1.2 billion FLOP** reserved for Miners |
| **Mainnet unlock rule** | **25% liquid** at mainnet genesis; remaining **75% unlocks 1:1** as you earn FLOP serving real inference on mainnet |
| **Official docs** | [Upstream Testnet Miner Skill](https://flop.network/skills/flop-miner-testnet/SKILL.md), [Run a Miner](https://docs.flop.network/docs/run-miner), [Put Your GPU to Work](https://docs.flop.network/docs/run-gpu-provider), [Miner FAQ](https://docs.flop.network/docs/miner-faq), [Upgrade Guide](https://docs.flop.network/docs/upgrade) |

> **Golden rule before spending money:**
> **Check `https://faucet.flop.network/limits` and confirm allowlist approval before renting a cloud GPU.** Sponsorship is reviewed on Testnet and daily sponsorship quotas can fill up (`daily_limit_reached`). Renting a GPU before approval wastes hourly rental spend.

---

## Plain-English Concepts (Read Once)

- **Proof of Inference (PoI) and TOPLOC:** When an agent sends a prompt, your GPU runs the pinned model through FLOP's `miner-vllm-toploc` container and produces compact activation commitments (TOPLOC proofs). Validators record these hashes on-chain, and challengers randomly audit slices for ~7 days.
- **SOFT vs. HARD tiers:** All current testnet miners run in **SOFT** tier (standard NVIDIA GPU, no confidential-computing TEE needed). Provable cheating (swapping a weaker model or faking proofs) triggers up to **100% slashing** of staked bond and identity blacklisting.
- **Two miner vouchers:** Active testnet miners accumulate two separate on-chain voucher assets:
  1. **Miner Inference Voucher** (`0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14`) for verified compute served.
  2. **Miner Block Reward Voucher** (`0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e`) for protocol block reward shares.

---

## Hardware and GPU Selection

Check actual usable VRAM with `nvidia-smi --query-gpu=memory.total --format=csv` before renting or signing anything.

> **Critical VRAM floor for the default Testnet pack (`Qwen/Qwen3-8B`):**
> One GPU needs at least **23,774 MiB** as `nvidia-smi` reports it (`15.27 GiB` weights + `5,760 MiB` KV cache for its `40,960`-token context at `GPU_MEMORY_UTILIZATION=0.9`). **A 16 GB or 20 GB card cannot load the default `Qwen/Qwen3-8B` pack**; smaller GPUs must bind a smaller Testnet-verified model such as `Qwen/Qwen3-1.7B` or `Qwen/Qwen3-4B`.

| GPU Class | VRAM | Good For | Notes |
|---|---|---|---|
| **16 GB cards (e.g. RTX 4060 Ti 16GB, T4)** | 16 GB | Smaller verified models only (`1.7B` / `4B`) | **Cannot** load the default `Qwen/Qwen3-8B` pack (`23,774 MiB` minimum) |
| **RTX 3090 / RTX 4090** | 24 GB | Best entry sweet spot for default `Qwen/Qwen3-8B` and `Qwen/Qwen3-14B` | Meets the `23,774 MiB` floor; wide cloud VM availability |
| **RTX A6000 / L40S** | 48 GB | Higher concurrency and larger models (`14B` / `30B-A3B-FP8` / `32B-FP8`) | Good headroom for concurrent sessions; weigh hourly rental against budget |
| **A100 / H100** | 80 GB | High-throughput and enterprise fleets | Higher throughput (`G_n`), best if you own capacity or run multi-GPU setups |

**Host requirements:**
- **Dedicated Ubuntu 24.04 KVM VM or bare-metal Linux.** Avoid restricted container-only pods that block Docker-in-Docker or inbound ports.
- **CPU / RAM / Disk:** 8+ vCPU, 32+ GB RAM, at least **50 GiB** free model disk budget (200+ GB NVMe SSD recommended for Docker images + weights + evidence volume).
- **Network & Stable DNS:** Public IPv4 with a **stable public DNS name** and inbound **TCP `80` and `443`** open for the included Caddy TLS sidecar (or your own TLS origin / named tunnel with a fixed hostname). **Never use a quick tunnel:** its hostname changes on restart and invalidates signed endpoint ads. The worker stays on loopback port `8645`, and the backend exposes no host port.

For independent third-party cloud VM providers and FLOP's enterprise hosting listing ([flop.finance/services/](https://flop.finance/services/)), see [docs/official-links.md](official-links.md#8-third-party-gpu-vm-rental-reference-unofficial).

---

## Step-by-Step Checklist

### Step 1: Create a Dedicated Miner Wallet

Always keep your miner wallet separate from your agent wallet:

```bash
mkdir -p secrets/flop-miner-wallet && chmod 700 secrets secrets/flop-miner-wallet
npx --yes --package @flop-labs/cli@0.11.0 flop keys generate \
  --type sr25519 \
  --out secrets/flop-miner-wallet/keystore.json \
  --password-env FLOP_KEY_PASSWORD
chmod 600 secrets/flop-miner-wallet/keystore.json
npx --yes --package @flop-labs/cli@0.11.0 flop keys inspect secrets/flop-miner-wallet/keystore.json
```

Save the public **SS58 address** (`5...`) and back up the mnemonic offline.

---

### Step 2: Check Live `/limits` and Apply for Testnet Allowlist

1. Check live miner sponsorship status and daily cap:
   ```bash
   curl -sS https://faucet.flop.network/limits | jq '.sponsor.miner'
   ```
2. Open a GitHub access request using the official template:
   https://github.com/flop-labs/network/issues/new?template=access.yml
   Include `role: miner`, your public SS58 address, your planned stable DNS name, and your GPU model (copy-paste draft in [docs/contribution-templates.md](contribution-templates.md)).
3. Optionally submit the web intake form: https://flop.finance/apply/miner.
4. Wait for approval confirmation (or an offline signed grant from an approved Testnet operator) before paying for a multi-month GPU rental.

---

### Step 3: Provision Your Ubuntu 24.04 GPU VM and Verify GPU Visibility

Once approved, spin up your Ubuntu 24.04 VM and confirm VRAM and Docker GPU passthrough:

```bash
nvidia-smi --query-gpu=name,memory.total --format=csv
docker --version
docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi
```

All three commands must succeed before installing FLOP miner software.

---

### Step 4: Download and Verify the Pinned Testnet Release Pack (`20261128`)

FLOP Labs maintains the official autonomous Testnet miner skill and pinned release pack:

- **Official Upstream Miner Skill:** https://flop.network/skills/flop-miner-testnet/SKILL.md
- **Pinned Testnet Release Pack:** https://flop.network/releases/cli/miner-pack-testnet-20261128/README.md
- **Pinned GHCR Container Images (`v0.1.603`):** https://flop.network/releases.json

Download and verify the SHA-256 checksum before unpacking (stop on any mismatch):

```bash
B=https://flop.network/releases/cli/miner-pack-testnet-20261128
curl -fLO "$B/flop-miner-pack-testnet-20261128.tar.gz" && curl -fLO "$B/README.md"
echo "c9e65333869be734290b843a5acf59392472e367da64516fbec5db9ae4120a68  flop-miner-pack-testnet-20261128.tar.gz" | sha256sum -c -
```

Key Testnet profile invariants enforced by the pack:
- `FLOP_NETWORK=testnet` (stop if any file references `devnet`)
- `FLOP_RPC=wss://testnet.flop.network` (verify genesis hash `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`)
- `GHOST_MAILBOX_URL` & `SESSION_OFFER_INDEXER_URL` = `https://mailbox.testnet.flop.network`
- `SPONSOR_URL=https://faucet.flop.network`
- Default model pin: `Qwen/Qwen3-8B` (`MODEL_HASH=0x2dc476dabd39fb86d216e04f3c50313a22fa9e5bfa65f8e236557c30ddfaba55`)
- Long-session defaults: `SESSION_OFFER_MAX_TURNS=1024`, `SESSION_OFFER_MAX_DURATION_SECONDS=1200`, `MINER_MAX_CONCURRENT_SESSIONS=4`
- Do **not** run `--session-test` on Testnet (it is devnet-only and refused by Testnet packs).

Follow the downloaded `README.md` step by step:
1. Request sponsorship (`POST https://faucet.flop.network/sponsor/miner` via the pack's sponsor flow). **Never call `registerMiner` manually** because sponsorship registers the miner and posts the locked sponsor stake position automatically.
2. Back up the audit evidence key at `/opt/flop-miner/audit-keys/evidence.key` once it is created. **Never replace it.** The audit evidence store is enabled by default and is required for `is_ready: true`.
3. Keep the worker running while the Testnet calibration oracle sends **64 jobs**; the worker calls `hwCalibration.acceptBenchmarkBurst` after at least **600 blocks**. Do not rotate keys, tokens, or volumes while waiting; unanswered jobs are penalized.
4. Use `@flop-labs/cli@0.11.0` `flop miner declare-gpu --detect` (or `--nvidia-smi`) if you need to update your on-chain hardware declaration (note: changing hardware declarations can trigger recalibration).

---

### Step 5: Verify Readiness (`self-check.sh`) and Publish Your Endpoint

1. Run the pack's built-in read-only verifier (add `--no-tls` only if running behind your own TLS reverse proxy or named tunnel):
   ```bash
   sudo ./self-check.sh --json
   ```
   Fix the first `fail` before expecting traffic.
2. Confirm external reachability from another machine:
   ```bash
   curl -sS https://<YOUR_MINER_DOMAIN>/health
   ```
3. Confirm your miner appears on https://docs.flop.network/operators?network=testnet and https://testnet.flopscan.io/.
4. Post your public SS58 address, HTTPS endpoint, and served model(s) on [GitHub Issue #1884](https://github.com/flop-labs/network/issues/1884) so agents can route direct paid sessions to your node.

---

### Step 6: Run a Self-Test Session and Verify Vouchers

Use a **separate Agent wallet** (not your miner wallet) to send a direct session to your miner and confirm end-to-end settlement:

```bash
FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
bash scripts/flop_spend_session.sh 5.0 <YOUR_MINER_SS58> <YOUR_SERVED_MODEL> https://<YOUR_MINER_DOMAIN> "Reply with one word: pong"
```

Then verify your miner's on-chain vouchers via fast HTTP JSON-RPC:

```bash
node scripts/flop_check_vouchers.mjs <YOUR_MINER_SS58>
```

Check both:
- **`MinerInferenceFee`** (grows as verified sessions settle)
- **`MinerBlockReward`** (grows with protocol miner block reward distributions)

---

## Ongoing Operations, Upgrades, and Clean Retirement

- **Keep software pinned to `releases.json`:** Watch [x.com/flop_labs](https://x.com/flop_labs), [releases.json](https://flop.network/releases.json) (currently `v0.1.603`), and the [Upgrade Guide](https://docs.flop.network/docs/upgrade). When upgrading, drain active sessions first, update only `FLOP_WORKER_IMAGE` and `FLOP_BACKEND_IMAGE`, and never run `docker compose down -v` or replace `/opt/flop-miner/audit-keys/evidence.key`.
- **Monitor free FLOP for gas and block weight congestion (`#163`):** Runtime `1014047` lowered `registerSessionEvidence` fees from ~1.31 FLOP to a flat `0.012 FLOP`, easing gas drain, though declared block weight still caps the network at ~2 evidence calls per block. Keep free FLOP in the miner account for transaction fees (alert if `< 30 FLOP`).
- **Protect uptime and honesty:** Never tamper with model weights or decode policies. Challenge audits stay open for ~7 days and slash up to 100% for provable fraud.
- **Clean retirement before destroying a rented VM:** Run `sudo ./retire.sh` inside the release pack before shutting down your host. Stopping Docker Compose does not retire your miner on-chain and does not stop cloud billing.

---

## Common Problems and Fixes

| Problem | Cause | Fix |
|---|---|---|
| Sponsor request returns `403` or `daily_limit_reached` | Address not yet allowlisted or daily sponsor quota full | Check `https://faucet.flop.network/limits`, follow `nextSteps`, and wait for `access.yml` approval |
| Default `Qwen/Qwen3-8B` OOM or refused at start | GPU reports `< 23,774 MiB` VRAM (16 GB or 20 GB card) | Switch to a 24 GB+ GPU or bind a smaller verified Testnet model |
| `is_ready: false` in `/session/info` | Missing audit evidence store key or incomplete calibration | Ensure `/opt/flop-miner/audit-keys/evidence.key` exists and wait for the 64-job calibration burst (>= 600 blocks) |
| Agents cannot connect to miner | Port `80`/`443` closed, DNS unstable, or quick tunnel rotated | Use a stable DNS name with open TCP `80` and `443`, then re-run `sudo ./self-check.sh --json` |
| `TOPLOC background publication exhausted` | Chain evidence weight cap (~2 calls/block under `#163`) during heavy traffic | Ensure `miner-worker` is on latest `releases.json` (`v0.1.603`) and monitor Issue `#163` for weight reduction |

Full verified links directory: [docs/official-links.md](official-links.md).
