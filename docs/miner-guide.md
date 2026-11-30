# FLOP Testnet GPU Miner Guide (End to End)

This playbook covers evaluating hardware, securing sponsor allowlist approval without wasting GPU rent, installing the official Testnet miner pack, passing calibration, and earning Miner Vouchers on `flop_testnet`.

Checked 2026-11-30 against `https://flop.network/skills/flop-miner-testnet/SKILL.md`, official FLOP miner economics docs, and live `flop_testnet` state (runtime `1014042`).

## How Miner rewards and vouchers work

- Genesis pool: **1,200,000,000 FLOP** (6.6% of year-10 supply), allocated pro rata on **verified compute served** (`G_n`). Idle hardware earns nothing.
- Two on-chain voucher assets on `flop_testnet`:
  - **Miner Inference Voucher** (`0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14`): minted from settled paid inference sessions (active since block `448,896`).
  - **Miner Block Reward Voucher** (`0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e`): minted from block reward periods (starting 1 December 2026 SGT).
- Mainnet unlock: **25% liquid at genesis**. The remaining **75% unlocks 1:1** for every 1 FLOP the miner earns on mainnet (block rewards and inference fees). You must keep mining after mainnet launch to unlock the remaining 75%.
- Mainnet block reward share: Miners receive **75% of the 96 FLOP block reward** (72 FLOP per block, halving every 730 days five times to a 2.25 FLOP floor) plus **85% of inference fees**.

## Hardware & hosting requirements

| Requirement | Testnet Default (`Qwen/Qwen3-8B`) | Smaller Verified Models (`1.7B` / `4B`) |
|---|---|---|
| OS | Ubuntu 24.04 Linux (amd64) with root access | Ubuntu 24.04 Linux (amd64) with root access |
| Runtime environment | Full Linux VM with NVIDIA Docker GPU support | Full Linux VM with NVIDIA Docker GPU support |
| Minimum GPU VRAM | **23,774 MiB** as reported by `nvidia-smi` (RTX 3090 24 GB, RTX 4090 24 GB, RTX 5090 32 GB, L40/A6000 48 GB, H100 80 GB) | 16 GB VRAM cards (RTX 5080, RTX 5070 Ti, L4, etc.) |
| Model disk space | >= 50 GiB free NVMe | >= 50 GiB free NVMe |
| Network & DNS | Stable public DNS hostname with inbound TCP `80` and `443` (or named tunnel with fixed hostname) | Same |

**Do not use container-only pods alone or quick tunnels:**
- A standard single-container pod that cannot run Docker-in-Docker cannot run both `miner-worker` and `miner-vllm-toploc` on the same machine (if using a RunPod GPU pod, pair it with a separate small Linux VPS running the worker + TLS proxy, or rent a full KVM GPU VM from providers like TensorDock or Vast.ai VM mode).
- Never use a quick tunnel whose URL changes on restart; your signed endpoint advertisement will break.

### Official GPU throughput normalization (relative to H100 PCIe = 1.0)

From [docs.flop.network/docs/miner-and-validator-economics](https://docs.flop.network/docs/miner-and-validator-economics):

| GPU | VRAM | FLOP Normalization Factor | Notes |
|---|---:|---:|---|
| B300 | 275 GB | 5.40x | Enterprise cluster tier |
| B200 | 180 GB | 3.47x | Enterprise cluster tier |
| H100 SXM / H200 | 80-141 GB | 1.50x | High-capacity enterprise |
| H100 PCIe | 80 GB | 1.00x | Reference benchmark unit |
| RTX PRO 6000 Blackwell | 96 GB | 0.66x | Workstation enterprise |
| A100 80GB | 80 GB | 0.48x | Older datacenter |
| RTX 5090 | 32 GB | 0.46x | Recommended consumer/prosumer build in FLOP docs |
| RTX 4090 | 24 GB | 0.36x | Strong efficiency per rental dollar; proven top-10 earner on testnet |
| RTX 5080 | 16 GB | 0.25x | Fits smaller models only (below 23,774 MiB `Qwen3-8B` floor) |
| RTX 3090 | 24 GB | ~0.16x (calibrated ~35k GFLOP/s) | Lowest entry cost that still fits `Qwen3-8B` |

Consumer cards do not dilute enterprise cards: rewards scale strictly with verified `G_n` delivered. On day 1 of scored testnet (30 Nov 2026), active RTX 3090, 4090, 5080, and 5090 miners with published HTTPS endpoints ranked in the Top 12 for Inference Vouchers while ~83% of calibrated miners earned zero due to having no reachable traffic path.

## Step 1: Check live sponsor status before renting hardware

Query `https://faucet.flop.network/limits` and inspect `sponsor.miner`:

```bash
curl -fsS https://faucet.flop.network/limits | jq '.sponsor.miner'
```

On Testnet, sponsorship posts the locked miner stake (10,000 FLOP base + ~0.025 FLOP per calibrated G_n/s) and a small fee grant, so you do not need to buy or farm test FLOP to stake.

**Zero-waste allowlist sequence (important when `automatic.open` is `false` / `automatic_full`):**
1. Per `https://flop.network/skills/flop-miner-testnet/SKILL.md`, Testnet sponsorship is reviewed and returns HTTP `403` until your miner SS58 address is allowlisted.
2. Generate your dedicated miner SS58 keystore locally first (`$0` cost) and pick your planned stable DNS subdomain.
3. Open an access request at [github.com/flop-labs/network/issues/new?template=access.yml](https://github.com/flop-labs/network/issues/new?template=access.yml) with:
   - Role: `miner`
   - Public miner SS58 address
   - Planned public HTTPS hostname
   - GPU model and target verified model (for example `1x RTX 4090 24 GB`, `Qwen/Qwen3-8B`)
4. Wait for allowlist approval (or until `sponsor.miner.automatic.open` turns `true`) **before** paying for a multi-month GPU VM rental.

Never call `registerMiner` manually on a sponsored account; sponsorship registers the miner and posts the locked sponsor position automatically.

## Step 2: Download and verify the official Testnet miner pack

Verify genesis (`0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`), then download the release pack and verify its SHA-256 before unpacking:

```bash
B=https://flop.network/releases/cli/miner-pack-testnet-20261126
curl -fLO "$B/flop-miner-pack-testnet-20261126.tar.gz"
curl -fLO "$B/README.md"
echo "2d9a2046286fe84ad75f33cb1a9586c8c1977efec7c50e3a9a31aa7167e41b8b  flop-miner-pack-testnet-20261126.tar.gz" | sha256sum -c -
```

Stop immediately on any checksum mismatch. Confirm `miner.env.example` or `pack.json` sets `FLOP_NETWORK=testnet` and references no `devnet` hosts:
- `FLOP_RPC=wss://testnet.flop.network`
- `GHOST_MAILBOX_URL=https://mailbox.testnet.flop.network`
- `SESSION_OFFER_INDEXER_URL=https://mailbox.testnet.flop.network`
- `SPONSOR_URL=https://faucet.flop.network`
- Default verified model: `Qwen/Qwen3-8B` (`MODEL_HASH=0x2dc476dabd39fb86d216e04f3c50313a22fa9e5bfa65f8e236557c30ddfaba55`)

Check GPU memory before starting:

```bash
nvidia-smi --query-gpu=name,memory.total --format=csv
```

## Step 3: Install, sponsor, and pass calibration

Follow the extracted `README.md` (or installer pack):

```bash
tar xzf flop-miner-pack-testnet-20261126.tar.gz
cd flop-miner-pack
```

- Point your DNS A/AAAA record to the host's public IPv4/IPv6 with TCP `80` and `443` open for Caddy TLS (or configure your named tunnel). Keep worker port `8645` on loopback only and expose no host port for the backend.
- Move your approved miner keystore into place (if pre-generated) or let the installer create one and type the keystore password on the host.
- Back up `/opt/flop-miner/audit-keys/evidence.key` and your keystore offline as soon as they are created. Never replace `evidence.key` or rotate keys/volumes on restarts.
- Once sponsored, the worker publishes its Ghost key and the Testnet calibration oracle sends **64 benchmark jobs**. After at least **600 blocks** (~10 to 30 minutes), the worker submits `hwCalibration.acceptBenchmarkBurst`. Keep the machine online continuously during calibration; unanswered jobs incur penalties.

## Step 4: Verify readiness and attract inference traffic

Run the built-in read-only self-check:

```bash
sudo ./self-check.sh --json
# Add --no-tls if terminating TLS on an upstream reverse proxy or named tunnel
```

Confirm:
- Genesis hash check passes.
- Miner is registered, active, bonded, and calibrated.
- `/session/info` reports `is_ready: true` (requires the audit evidence store, enabled by default).
- Public endpoint responds to `POST /session/info-proof` with `ready: true` and matching `genesis_hash`.

Gateway admission is automatic once all checks pass. To also capture direct agent traffic (which currently drives a large share of scored testnet volume), post your verified miner SS58, public HTTPS endpoint, and model slug in [flop-labs/network#1884](https://github.com/flop-labs/network/issues/1884).

## Step 5: Monitor vouchers, risks, and clean retirement

Check your live Miner Inference and Block Reward vouchers directly on-chain:

```bash
node scripts/flop_check_vouchers.mjs <miner-ss58>
```

Operational risks to watch:
- **Evidence registration fees (`#163`):** On current runtime `1014042`, `registerSessionEvidence` costs ~1.31 FLOP per session. Ensure your fee balance stays funded and understand minimum profitable escrow levels.
- **SOFT tier audits & slashing:** Roughly 1 in 40 sessions (2.5%) is randomly audited with a **2-hour response deadline**. Silence defaults to a fraud verdict: **100% stake slash and permanent identity/hardware blacklist**. Liveness faults are lower (1-5%). Always keep `evidence.key` and `worker-data` intact.
- **Clean shutdown:** Before cancelling a cloud GPU VM, retire the miner on-chain first with `sudo ./retire.sh`, then **delete the VM at the cloud provider** (stopping Docker containers does not stop hourly billing).
