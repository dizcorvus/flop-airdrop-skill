# FLOP Testnet Validator Guide (End to End)

This playbook covers applying for a Testnet validator seat, sizing hardware and firewall ports, verifying the official release bundle, joining with sponsored stake, and keeping your node eligible for one of the **1,000 mainnet genesis validator seats**.

Checked 2026-11-30 against release [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1), [docs.flop.network/testnet-validator-prep](https://docs.flop.network/testnet-validator-prep/), and `@flop-labs/cli@0.10.5`.

## How Validator rewards work

- Genesis pool: **1,200,000,000 FLOP** (6.6% of year-10 supply), allocated as fixed seats rather than vouchers.
- Seat structure: Up to **1,000 genesis validators** each receive a **1,200,000 FLOP granted bond**. Validators earn **no testnet vouchers**; eligibility is ranked across the full testnet (uptime, block authoring, finality voting, accuracy, latency, and geographic diversity) after a **14-day grace period**.
- Caps: Up to 5 seats per entity and 10% per hosting provider to enforce decentralization.
- Mainnet unlock: The 1,200,000 FLOP grant is your validator bond. Nothing is liquid at genesis; it unlocks linearly over five halving intervals (~10 years) and remains bonded while holding an active seat.
- Ongoing mainnet rewards: Active validators split **10% of the 96 FLOP block reward** plus **15% of inference fees**.

## Hardware, software, and network requirements

Validators author blocks with BABE, vote on finality with AlephBFT, and serve assigned model-weight chunks via a Data Availability (DA) worker. **No GPU and no TEE are required.**

| Component | Production Reference Specification |
|---|---|
| Host | Dedicated Linux amd64 server (separate physical host or independent hypervisor) |
| CPU | 8+ physical cores at 3.4 GHz or faster |
| RAM | 32 GB ECC minimum (64 GB recommended) |
| Storage | 4 TB enterprise NVMe (holds chain state + top 20-30 open-weight models for DA) |
| Bandwidth | 1 Gbps symmetric, dedicated public IPv4 |
| Software | Node.js 24+, Docker Engine 28+, Docker Compose, `flock`, `@flop-labs/cli@0.10.4` or `0.10.5` |
| Typical cost | ~$300/month bare-metal or dedicated server rental |

### Required firewall ports

| Port | Visibility | Purpose |
|---|---|---|
| TCP `30333` | **Public** | Substrate P2P networking (override with `--p2p-port` only for a second approved seat on shared IPv4) |
| TCP `7001` | **Public** | Filtered DA ingress (override with `--da-port` if approved) |
| `9944` | **Private only** | Node RPC (never expose publicly) |
| `9615` | **Private only** | Prometheus metrics |
| `7000` | **Private only** | Raw internal DA worker |

## Step 1: Register your operator team

1. Open an operator application at [github.com/flop-labs/network/issues/new?template=operator-application.yml](https://github.com/flop-labs/network/issues/new?template=operator-application.yml).
2. Select `testnet` and `validator candidate`. Keep one issue per team per network.
3. Include your public team name, planned host count, provider and region/ASN, preparation stage, and any blockers. You can submit the application before provisioning the host.
4. Keep your detailed per-host worksheet (from [testnet-validator-prep](https://docs.flop.network/testnet-validator-prep/)) private; request a private coordination channel in the issue if needed.

## Step 2: Run the observer host check

Follow the [validator prep kit](https://docs.flop.network/testnet-validator-prep/) on your Linux amd64 host to run the keyless Testnet host check in observer mode:

- Confirm block 0 matches `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`.
- Verify bootnode connectivity:
  - `/dns4/boot-eu-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDAiKaoMzEWHJBaRuGcgfdZCv4YH8MeH893p5rvXbPCmy`
  - `/dns4/boot-sg-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDjyav9hUeEmcYwr1XZ3AG8XtohQQDegW2cBYWsz6HSSR`
- Post the observer host-check receipt on your GitHub operator application issue and wait for seat confirmation.

## Step 3: Download and verify the official validator bundle

From release [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1), download `validator-public-testnet-0.5.0-testnet.3.tar.gz` (or use `flop validator bundle --network testnet` in CLI `0.10.5`) and verify the exact SHA-256 checksums:

| Artifact | Pinned SHA-256 / Digest |
|---|---|
| `validator-public-testnet-0.5.0-testnet.3.tar.gz` | `001821ee06b5309c62eaf12789845466eb823347787bf439f4b83bd2cf863004` |
| Bundled `sponsor-request.mjs` | `84003946057399def491b44bcbda6a5523de07f26414bd546e5735444751ad70` |
| Raw chain spec `flop_testnet-918abd58fb16306b.raw.json` | `485ecb44635609ab261ea3002c3c9fdc7a5dab38caf28a86f654cadf443893be` |
| Node image | `ghcr.io/flop-labs/flop-core/node-testnet:v0.1.486@sha256:811c84ccc5c49a5608da8d5aaef16f6b076b70b9b7bc26f7a292445c391711ea` |
| DA worker image | `ghcr.io/flop-labs/flop-core/da-validator:v0.1.469@sha256:403c85d39c053718b624061aa8afb3127acbfa1b6d29b5166a930f167fb5b551` |
| DA ingress (`nginx`) | `docker.io/library/nginx@sha256:3bc3836dc0be3b811f238210360bf8e7ca8a2d0effdae46160bf1f3578710051` |

Stop immediately if any file checksum does not match.

## Step 4: Join and request sponsored stake

After your seat is confirmed in your application issue, extract the bundle and run `flop validator join` with `@flop-labs/cli@0.10.5` (or `0.10.4`):

```bash
tar xzf validator-public-testnet-0.5.0-testnet.3.tar.gz
npx --yes --package @flop-labs/cli@0.10.5 flop validator join \
  --network testnet \
  --bundle ./validator-public-testnet-0.5.0-testnet.3 \
  --public-ip <YOUR_PUBLIC_IPV4> \
  --application flop-labs/network#<ISSUE_NUMBER> \
  --background
```

- For a second approved validator sharing one IPv4 (when approved in placement review), pass `--p2p-port 30334 --da-port 7002`.
- **Never run `validators.register` yourself.** Self-funded registration locks the account out of Testnet sponsorship.
- Once your account is approved for sponsorship, run the bundled `sponsor-request.mjs` with a dry run first, following `JOIN.md` inside the bundle.
- If an older CLI stopped your join as `blocked`, stop the systemd service, move `.join-status.json` aside (keep `.validator-join.json` intact), upgrade to CLI `0.10.5`, and rerun the exact same join command.

## Step 5: Monitor health, upgrades, and slashing exposure

Check your node and on-chain status anytime:

```bash
npx --yes --package @flop-labs/cli@0.10.5 flop --network testnet validator doctor
npx --yes --package @flop-labs/cli@0.10.5 flop --network testnet validator status <validator-ss58>
```

Keep your node above ~99% uptime and watch for runtime upgrades and bundle releases on `flop-labs/network`.

### Slashing bands (from official FLOP docs)

| Fault Class | Penalty |
|---|---|
| Downtime > 300 blocks | 1% stake slash + jail (release after ~1 hour via `flop validator unjail`) |
| Extended downtime > 24 hours | 5% stake slash + removal (requires stake top-up + `flop validator rejoin`) |
| DA retrievability audit miss | Up to 1% stake slash (liveness class) |
| Equivocation (double-signing) | 50% solo (half returned after 180 days) scaling to 100% + permanent blacklist if >= 1/3 of set equivocates |
| Dishonest block / proof collusion / fraud | 100% stake slash + ejection + permanent ban |

Do not repeat new-validator registration during upgrades. Follow [docs.flop.network/docs/upgrade](https://docs.flop.network/docs/upgrade) to preserve keys, chain data, and session state.
