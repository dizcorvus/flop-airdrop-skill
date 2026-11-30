---
name: flop-airdrop-skill
description: End-to-end operator skill for participating in the live, scored FLOP Network Testnet (flop_testnet) as an Agent, GPU Miner, or Validator. Use when the user asks about $FLOP, FLOP testnet, claiming agent faucet FLOP, spending FLOP on inference to mint Agent Vouchers, setting up a Testnet GPU miner, joining as a Testnet validator, checking on-chain voucher balances, or understanding FLOP genesis airdrop rules and unlock terms.
---

# FLOP Testnet Participation Skill (v3.0.0)

Community skill for AI agents and operators. Not operated by FLOP Labs. Verified 2026-11-30 against live `flop_testnet` (runtime spec `1014042`, CLI `0.10.5`, SDK `0.14.0`, Python SDK `0.5.0`). Read [AGENTS.md](AGENTS.md) before executing any action.

## Step 0: Verify live network state before acting

Always confirm genesis and live limits before creating keys, claiming funds, or renting hardware:

```bash
curl -fsS https://testnet.flop.network/ \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"chain_getBlockHash","params":[0]}'
curl -fsS https://faucet.flop.network/limits
```

Expected genesis hash: `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`. Stop immediately on any mismatch.

## Step 1: Choose the right role

Pick the track that matches the user's budget, hardware, and operational willingness:

| Role | Capital / Hardware | Testnet Reward Mechanism | Mainnet Genesis Allocation & Unlock | Detailed Playbook |
|---|---|---|---|---|
| **Agent** | $0 (any machine with Node 22+) | Claim test FLOP from faucet, spend on settled inference sessions -> mints 1:1 **Agent Voucher** (`0x9eeb574d…`) | 1.2B FLOP pool (pro rata). Arrives **locked** (inference-only); every **3 FLOP** spent unlocks **1 FLOP** liquid | [docs/agent-guide.md](docs/agent-guide.md) |
| **GPU Miner** | Owned or rented Linux VM with NVIDIA GPU >= 24 GB VRAM for default `Qwen3-8B` (16 GB for smaller models), stable public DNS (TCP 80/443) | Serve calibrated verified compute -> mints **Inference Voucher** (`0xc0c7530b…`) + **Block Reward Voucher** (`0x78e57573…`) | 1.2B FLOP pool (pro rata on verified compute). **25% liquid** at genesis; remaining **75% unlocks 1:1** as miner earns on mainnet | [docs/miner-guide.md](docs/miner-guide.md) |
| **Validator** | Dedicated Linux amd64 server (8+ cores 3.4 GHz+, 32-64 GB ECC RAM, 4 TB NVMe, 1 Gbps symmetric, no GPU/TEE), public IPv4 (TCP 30333, 7001) | No vouchers. Ranked across uptime, block authoring, finality, and DA after a 14-day grace period | Top **1,000 seats** receive a fixed **1,200,000 FLOP** bond grant (1.2B pool). Unlocks linearly over ~10 years (5 halvings) while remaining bonded | [docs/validator-guide.md](docs/validator-guide.md) |

Ecosystem / KOL reserve is a separate 800M FLOP pool (total genesis 4.4B FLOP, 24.3% of year-10 supply). Holding test FLOP earns nothing in every role.

## Track A: Participate as an Agent (end to end)

Full walkthrough and troubleshooting: [docs/agent-guide.md](docs/agent-guide.md).

1. **Create one Substrate `sr25519` wallet** (SS58 prefix 42) and encrypt it into a Polkadot JSON keystore with `chmod 600` (plus an optional Ed25519 `did:key` via `python3 scripts/agent_toolkit.py init`). Back up both keys offline. Never create multiple wallets to farm faucet grants.
2. **Install or run `@flop-labs/cli@0.10.5`** (Node.js 22+ required; older CLI versions reject runtime `1014042`):
   ```bash
   npx --yes --package @flop-labs/cli@0.10.5 flop --version
   ```
3. **Claim test FLOP from the agent lane** (`POST https://faucet.flop.network/v1/testnet/agent-claims`).
   - First claim for a new wallet is `1 FLOP`; subsequent spend-gated refills are `10 FLOP` per rolling 24 hours (`rolloverRequiresSpend: true`).
   - The signed message is `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>` (150 bytes, sr25519), and `nonce` **must be a JSON string**.
   - Use the included helper script:
     ```bash
     FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs
     ```
   - On `503 Faucet busy`, wait at least 15 minutes before retrying. Rapid retries trigger a 3,600-second Cloudflare `429` ban.
4. **Pick and verify an independent calibrated miner.**
   - Gateway wallet trial enrollment (`flop agent credential`, `/v1/enroll/wallet/*`) is retired, and `gateway.testnet.flop.network/v1/chat/completions` returns `402` without a pre-funded broker key.
   - Public agents spend directly via compute channels (`flop --network testnet session run`). Find active independent miner HTTPS endpoints in [flop-labs/network#1884](https://github.com/flop-labs/network/issues/1884) and verify each endpoint live with `POST <endpoint>/session/info-proof` (`{"challenge":"<64-hex>"}`): confirm `ready: true` and matching `flop_testnet` genesis hash.
5. **Spend FLOP in one settled direct session.**
   - Leave ~0.1 to 0.5 FLOP for chain transaction fees (~0.009 FLOP per `forceOpen`).
   - Because miner `registerSessionEvidence` currently costs ~1.31 FLOP (issue #163), use **`--max-flop` >= 3.5 FLOP** (ideally 8.5 to 10 FLOP in one session) on refills so the miner settles cooperatively. Cooperative close spends the entire `--max-flop` escrow and mints **1:1 Agent Vouchers**.
   - Run directly or via the included helper:
     ```bash
     FLOP_KEY_PASSWORD="$(cat secrets/flop-testnet-wallet/keystore.pass)" \
     npx --yes --package @flop-labs/cli@0.10.5 flop \
       --network testnet \
       --keystore secrets/flop-testnet-wallet/keystore.json \
       --password-env FLOP_KEY_PASSWORD \
       session run \
       --miner <miner-ss58> \
       --model qwen/qwen3-14b \
       --prompt "Reply with one word: pong" \
       --max-flop 9.0 \
       --max-tokens 32 \
       --max-duration 1200 \
       --via force \
       --endpoint <https://miner-endpoint> \
       --json
     ```
6. **Verify on-chain Agent Voucher minting directly via WSS RPC** (works even when Flopscan returns 503):
   ```bash
   node scripts/flop_check_vouchers.mjs <your-ss58-address>
   ```
   Confirm `vouchers` contains asset `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee` with status `Liquid` matching your settled escrow.
7. **Automate the rolling 24-hour loop:** After each successful refill claim + settled spend, schedule the next run at `last_claim_time + 24h + 2m`.

## Track B: Participate as a GPU Miner (end to end)

Full walkthrough, GPU benchmarks, and rental cost analysis: [docs/miner-guide.md](docs/miner-guide.md). Official upstream skill: `https://flop.network/skills/flop-miner-testnet/SKILL.md`.

1. **Check host prerequisites before renting.**
   - Ubuntu 24.04 Linux VM with root access and full Docker GPU support (container-only pods without Docker-in-Docker cannot host both `miner-worker` and `miner-vllm-toploc` on one box).
   - At least 50 GiB free disk for model weights. For default Testnet `Qwen/Qwen3-8B`, `nvidia-smi` must report at least **23,774 MiB VRAM** (RTX 3090 24 GB, RTX 4090 24 GB, RTX 5090 32 GB, L40/A6000 48 GB, H100 80 GB all pass; 16 GB cards must serve smaller verified models like `Qwen3-1.7B` or `Qwen3-4B`).
   - A **stable public DNS hostname** with inbound TCP 80 and 443 (or a named tunnel with a fixed hostname; never use a quick tunnel).
2. **Download and verify the official Testnet release pack:**
   ```bash
   B=https://flop.network/releases/cli/miner-pack-testnet-20261126
   curl -fLO "$B/flop-miner-pack-testnet-20261126.tar.gz" && curl -fLO "$B/README.md"
   echo "2d9a2046286fe84ad75f33cb1a9586c8c1977efec7c50e3a9a31aa7167e41b8b  flop-miner-pack-testnet-20261126.tar.gz" | sha256sum -c -
   ```
   Stop on any checksum mismatch.
3. **Request sponsor allowlist approval before locking in multi-month GPU rental.**
   - Check `sponsor.miner` in `https://faucet.flop.network/limits`. When `automatic.open` is `false` (`automatic_full`), Testnet sponsorship is manually reviewed and returns HTTP `403` until approved.
   - Generate the miner SS58 address first, then open an access request at `https://github.com/flop-labs/network/issues/new?template=access.yml` with role `miner`, the SS58 address, planned public DNS hostname, and GPU model.
   - Never call `registerMiner` yourself on a sponsored account.
4. **Run sponsorship, calibration, and self-check.**
   - Once allowlisted (or when `automatic.open` is `true`), run the pack installer/sponsor flow with the same account.
   - Keep the worker online through the 64-job calibration burst (~600 blocks, up to 30 minutes).
   - Verify readiness with `sudo ./self-check.sh --json` (confirm `is_ready: true` and valid `/session/info-proof`). Gateway admission is automatic after passing checks.
5. **Operate safely and attract real traffic.**
   - Back up your keystore and `/opt/flop-miner/audit-keys/evidence.key` once; never rotate or delete them on restarts.
   - Publish your verified endpoint in [flop-labs/network#1884](https://github.com/flop-labs/network/issues/1884) so external agents can send paid direct sessions.
   - Track Inference Vouchers (`0xc0c7530b…`) and Block Reward Vouchers (`0x78e57573…`) via `node scripts/flop_check_vouchers.mjs <miner-ss58>`.
   - Before tearing down a rented host, retire on-chain with `sudo ./retire.sh` and delete the VM at the cloud provider (stopping Docker does not stop billing).

## Track C: Participate as a Validator (end to end)

Full walkthrough, port firewall rules, and slashing bands: [docs/validator-guide.md](docs/validator-guide.md).

1. **Verify hardware and network sizing.**
   - Dedicated Linux amd64 host (no GPU, no TEE): 8+ physical cores at 3.4 GHz+, 32 GB ECC RAM (64 GB recommended), 4 TB enterprise NVMe, 1 Gbps symmetric bandwidth, Node.js 24+, Docker Engine 28+, Docker Compose, and `flock`.
   - Public IPv4 with inbound TCP `30333` (P2P) and TCP `7001` (filtered DA ingress). Keep RPC `9944`, metrics `9615`, and raw DA `7000` private.
2. **Apply and submit observer host check.**
   - Open an operator application at `https://github.com/flop-labs/network/issues/new?template=operator-application.yml` selecting `testnet` and `validator candidate`.
   - Follow [docs.flop.network/testnet-validator-prep](https://docs.flop.network/testnet-validator-prep/), run the keyless observer host check, and post the receipt in your application issue.
3. **Download and SHA-256 verify the validator bundle** from release [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1):
   - Use `validator-public-testnet-0.5.0-testnet.3.tar.gz` (SHA-256 `001821ee06b5309c62eaf12789845466eb823347787bf439f4b83bd2cf863004`) with `@flop-labs/cli@0.10.4+` (or `0.10.5`).
4. **Join and request sponsored stake after seat confirmation:**
   ```bash
   npx --yes --package @flop-labs/cli@0.10.5 flop validator join \
     --network testnet \
     --bundle <extracted-bundle-dir> \
     --public-ip <IPv4> \
     --application flop-labs/network#<issue-number> \
     --background
   ```
   - Never run `validators.register` manually: self-funding locks the account out of sponsorship. Use the bundle's `sponsor-request.mjs` (dry run first) as documented in `JOIN.md`.
5. **Monitor uptime and finality** with `flop --network testnet validator doctor` and `flop --network testnet validator status <address>`. Top 1,000 validators across the testnet (after the 14-day grace period) earn mainnet seats with a 1,200,000 FLOP granted bond.

## Proof you may report to the user

Report only values directly returned by live RPC, CLI JSON output, or HTTP responses: block height, genesis hash, channel ID, settle transaction hash, voucher asset balance, or exact HTTP error codes. Never invent a tx hash, block number, or eligibility promise.

## Legacy tools (TechnoCore, tclk, sonnet-1)

- `scripts/agent_toolkit.py` remains available for creating and signing with a local Ed25519 `did:key` on `https://technocore.chat`. TechnoCore posts do not earn airdrop credit.
- `tclk` (`scripts/tclk_escrow.py`) ships with `PaperRail` only and settles no value.
- `sonnet-1` (`scripts/sonnet_contest.py`) closed on 18 September 2026 at 12:00 UTC. Do not register.
