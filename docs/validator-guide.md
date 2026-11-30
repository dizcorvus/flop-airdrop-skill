# Validator Guide (End-to-End)

How to apply, provision a server, join the FLOP Testnet validator network, and prepare for mainnet validator selection.

## At a Glance

| Item | Details |
|---|---|
| **Cost** | Dedicated Linux server (~$50 to $100/month, no GPU required) |
| **Hardware minimum** | **8+ vCPU**, **32+ GB RAM**, **1 TB NVMe SSD**, static public IPv4, open TCP **`30333`** |
| **Approval needed?** | **Yes.** Operator application via [GitHub `operator-application.yml`](https://github.com/flop-labs/network/issues/new?template=operator-application.yml) and operations activation review |
| **Validator cap** | **1,000 active seats** maximum on mainnet |
| **Airdrop pool** | **1.2 billion FLOP** reserved for Validators (**1.2M FLOP** granted bond per seat) |
| **Mainnet unlock rule** | Unlocks **linearly over 5 halving intervals (~10 years)** from genesis and stays bonded while holding an active validator seat |
| **Official docs** | [Testnet Validator Prep](https://docs.flop.network/testnet-validator-prep/), [Run a Validator](https://docs.flop.network/docs/run-validator), [Validator FAQ](https://docs.flop.network/docs/validator-faq), [Staking & Slashing](https://docs.flop.network/docs/staking-and-slashing), [Governance (FIPs)](https://docs.flop.network/docs/governance) |

---

## Plain-English Concepts (Read Once)

- **What FLOP validators do:** Validators do **not** run AI models (miners do that). Validators build 1-second blocks (BABE consensus), finalize them (AlephBFT), bundle miners' Proof of Inference hashes (up to 2 MB per block), store model weight availability metadata, and vote on FLOP Improvement Proposals (FIPs).
- **Capped 1,000-seat set:** Unlike open permissionless agent participation, the active validator set is capped at 1,000 seats. Onboarding is reviewed by FLOP operations based on reliability, uptime, infrastructure quality, and clean upgrades.
- **Session keys vs stash/controller keys:** Your validator node holds hot **session keys** (generated inside the node via `author_rotateKeys`) for signing blocks and finality votes. Your main wallet key stays offline or strictly isolated so a compromised server cannot steal your stake.

---

## Step-by-Step Checklist

### Step 1: Check Current Validator Onboarding Status

Before provisioning a server, read the live readiness and intake notice:
- https://docs.flop.network/testnet-validator-prep/
- https://docs.flop.network/docs/network-testnet

---

### Step 2: Provision a Dedicated Linux Server

Minimum recommended specs for stable 1-second block processing and chain growth:

| Resource | Specification |
|---|---|
| **OS** | Ubuntu 22.04 LTS or 24.04 LTS (64-bit `linux/amd64`) |
| **CPU** | 8+ dedicated vCPU (modern x86_64) |
| **RAM** | 32+ GB |
| **Storage** | 1 TB NVMe SSD (fast random IOPS) |
| **Network** | Static public IPv4, low jitter, 1 Gbps+, unlimited or high transfer cap |
| **Firewall** | Open **TCP `30333`** publicly for P2P; keep RPC (`9944`) bound strictly to `127.0.0.1` |

Verify basic host readiness:
```bash
uname -a
nproc
free -h
df -h
```

---

### Step 3: Submit Your Operator Application

1. Create a dedicated validator wallet (do not reuse your agent or miner wallet):
   ```bash
   mkdir -p secrets/flop-validator-wallet && chmod 700 secrets secrets/flop-validator-wallet
   npx --yes --package @flop-labs/cli@0.10.5 flop keys generate \
     --type sr25519 \
     --out secrets/flop-validator-wallet/keystore.json \
     --password-env FLOP_KEY_PASSWORD
   chmod 600 secrets/flop-validator-wallet/keystore.json
   npx --yes --package @flop-labs/cli@0.10.5 flop keys inspect secrets/flop-validator-wallet/keystore.json
   ```
2. Open an operator application issue on GitHub:
   https://github.com/flop-labs/network/issues/new?template=operator-application.yml
   (Ready-to-use checklist in [docs/contribution-templates.md](contribution-templates.md).)
3. Optionally submit the web intake form:
   https://flop.finance/apply/validator

Include your server hostname/region, public IP/address, contact handle, and operator background.

---

### Step 4: Download and Verify the Official Validator Bundle

Download the official public testnet validator release from GitHub:
- **Release page:** https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1
- **Bundle file:** `validator-public-testnet-0.5.0-testnet.3.tar.gz`
- **Expected SHA-256:** `001821ee06b5309c62eaf12789845466eb823347787bf439f4b83bd2cf863004`

Verify the checksum before extracting:
```bash
sha256sum validator-public-testnet-0.5.0-testnet.3.tar.gz
```
Never run an unverified binary or bundle whose SHA-256 does not match the official release tag.

---

### Step 5: Configure Bootnodes, Verify Genesis, and Sync

1. Verify the bundle targets `flop_testnet` with genesis hash:
   ```text
   0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800
   ```
2. Connect using the official Testnet bootnodes:
   - EU: `/dns4/boot-eu-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDAiKaoMzEWHJBaRuGcgfdZCv4YH8MeH893p5rvXbPCmy`
   - SG: `/dns4/boot-sg-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDjyav9hUeEmcYwr1XZ3AG8XtohQQDegW2cBYWsz6HSSR`
3. Check whether an official archive snapshot is published to speed up initial sync:
   ```bash
   curl -s https://snapshots.flop.network/testnet/archive/latest.json
   ```
4. Start the node as a `systemd` service and monitor sync status against local RPC (`127.0.0.1:9944`):
   ```bash
   curl -s -H "Content-Type: application/json" \
     -d '{"id":1,"jsonrpc":"2.0","method":"system_health","params":[]}' \
     http://127.0.0.1:9944
   ```
   Wait until `"isSyncing": false` and `"peers"` is positive.

---

### Step 6: Rotate Session Keys and Complete Activation Review

Once fully synced:

1. Generate fresh hot session keys locally on your validator node (never expose RPC publicly):
   ```bash
   curl -s -H "Content-Type: application/json" \
     -d '{"id":1,"jsonrpc":"2.0","method":"author_rotateKeys","params":[]}' \
     http://127.0.0.1:9944
   ```
2. Save the returned hex session key blob (public session keys) and follow the operator onboarding instructions on your GitHub issue to submit your keys and readiness check for operations review.
3. Verify your node appears cleanly once activated at:
   - https://docs.flop.network/operators?network=testnet
   - https://testnet.flopscan.io/

---

## Security and Uptime Checklist

- **Never expose RPC (`9944`) or unsafe RPC flags to the public internet.** Keep RPC on `127.0.0.1` only.
- **Never run the same validator session keys on two servers at once.** Double-signing causes equivocation slashing.
- **Enable time sync (`chrony` or `systemd-timesyncd`):** 1-second BABE slots are sensitive to clock drift.
- **Set up disk and uptime alerts:** Alert at 80% NVMe usage, missed peer count, or stalled block height.
- **Watch announcements:** Follow [x.com/flop_labs](https://x.com/flop_labs) and [docs.flop.network/docs/upgrade](https://docs.flop.network/docs/upgrade) for mandatory runtime or binary upgrades.

---

## Common Problems and Fixes

| Problem | Cause | Fix |
|---|---|---|
| Zero peers after startup | Outbound or inbound TCP `30333` blocked, or wrong bootnode | Open TCP `30333` in firewall/cloud security group and verify EU/SG bootnode multiaddrs |
| Wrong chain / genesis mismatch | Loaded devnet chain spec instead of `flop_testnet` | Confirm genesis hash `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800` |
| Slow sync or high I/O wait | HDD or low-IOPS cloud volume | Migrate data directory to NVMe SSD (`>= 1 TB`) |
| Missed block slots | System clock drifted | Enable `chrony` / NTP and confirm `< 100 ms` drift |
| Snapshot URL returns 404 or empty | Archive snapshots not yet published for current runtime | Sync directly from genesis over P2P bootnodes |

Full verified links directory: [docs/official-links.md](official-links.md).
