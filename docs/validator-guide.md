# Validator Guide (End-to-End)

How to apply, pass the keyless Testnet host check, understand Round 1 seat limits, and join the FLOP Testnet validator set.

Verified against [docs.flop.network/testnet-validator-prep/](https://docs.flop.network/testnet-validator-prep/), [docs.flop.network/docs/testnet-validator-seats](https://docs.flop.network/docs/testnet-validator-seats), and [OPERATOR-INTAKE.md](https://github.com/flop-labs/network/blob/main/OPERATOR-INTAKE.md) on **2026-12-04**.

## At a Glance

| Item | Details |
|---|---|
| **Cost** | Dedicated Linux server (no GPU required; FLOP-confirmed hosts range from ~$60 to $300/month depending on provider and spec) |
| **Production reference host** | Linux `amd64`, **8 physical cores >= 3.4 GHz**, **32 GB ECC RAM** (64 GB recommended), **4 TB enterprise NVMe**, **1 Gbps symmetric**, Node.js 24+, Docker Engine 28+, Docker Compose, `flock` |
| **Ports** | Public **TCP `30333`** (P2P) and **filtered DA `7001`**; keep RPC `9944`, metrics `9615`, and raw DA `7000` strictly private/loopback |
| **Approval & seat rules** | Open registration via [operator-application.yml](https://github.com/flop-labs/network/issues/new?template=operator-application.yml); **Round 1 = 1 seat per team**, confirmed one at a time after passing the keyless host check |
| **Validator cap** | **1,000 active seats** cap (`AlephMaxCommittee = 100`, minimum active set `4`) |
| **Airdrop pool & grant** | **1.2 billion FLOP** pool (**1.2M FLOP** fixed granted bond per seat). **Validators earn NO vouchers.** |
| **Mainnet unlock rule** | **0% liquid at genesis.** Unlocks **linearly over 5 halving intervals (~10 years)** and stays bonded while holding an active seat |
| **Official docs** | [Testnet Validator Prep](https://docs.flop.network/testnet-validator-prep/), [Validator Seats & Limits](https://docs.flop.network/docs/testnet-validator-seats), [Operator Intake](https://github.com/flop-labs/network/blob/main/OPERATOR-INTAKE.md), [Run a Validator](https://docs.flop.network/docs/run-validator), [Validator FAQ](https://docs.flop.network/docs/validator-faq) |

---

## Plain-English Concepts (Read Once)

- **What FLOP validators do:** Validators do **not** run AI models (miners do that). Validators author 1-second blocks (BABE consensus), finalize them (AlephBFT), fold Proof of Inference hashes into blocks, maintain Data Availability (DA) custody and repair, and vote on FLOP Improvement Proposals (FIPs).
- **Fixed bond grant, no vouchers:** Unlike Agents and Miners, Validators earn **zero** on-chain vouchers. Each qualified seat receives a fixed **1,200,000 FLOP** granted bond at mainnet (0% liquid at genesis, linear unlock over ~10 years while remaining bonded).
- **Round 1 admission & seat limits:** Registration is open and free (you can apply while planning a host), but **seat confirmation and activation are separate reviewed steps**. Round one allows **1 seat per team**, confirmed one at a time on your registration issue after passing the keyless host check. Sponsored validators must also stay under one-third of the active set for automatic sponsorship, so allowlist/operator confirmation governs admissions while most validators are sponsored (daily sponsorship limit: 100/24h across allowlisted and automatic combined).
- **Provider & ASN diversity:** No hard provider cap is ratified yet for Testnet, but Hetzner already hosts many confirmed seats. Choosing an underrepresented hosting provider, ASN, or metro helps the set and strengthens your application.

---

## Step-by-Step Checklist

### Step 1: Review Live Seat Rules and Confirmed Providers

Before renting a server, read:
- https://docs.flop.network/testnet-validator-prep/
- https://docs.flop.network/docs/testnet-validator-seats

Providers that have already passed FLOP's keyless host check and received Round 1 confirmations include Hetzner (Helsinki/Germany), OVHcloud (London/Warsaw/Beauharnois/Vint Hill), MEVSPACE (Warsaw), Vultr (London/Milan/Frankfurt/Seattle/Singapore/Osaka), Google Cloud (`europe-west1`), PebbleHost (UK), ANAFRA (Czechia), InterServer (NJ/TX), DigitalOcean (`NYC2`), Massed Compute (Ashburn), and Velia.net (Singapore). Always confirm provider ToS and bandwidth limits before ordering.

---

### Step 2: Submit Your Operator Application First

You may submit your application **before** your host is provisioned (mark unknowns as pending):

1. Open one GitHub application per team per network:
   https://github.com/flop-labs/network/issues/new?template=operator-application.yml
   (Ready-to-use checklist in [docs/contribution-templates.md](contribution-templates.md).)
2. Optionally also submit https://flop.finance/apply/validator.
3. Track progress via intake labels documented in `OPERATOR-INTAKE.md`:
   - `intake:operator` + `status:intake`: application recorded (not chain admission)
   - `intake:sync-qualified`: keyless sync, restart, and P2P checks verified by operations
   - `intake:validator-active`: seat confirmed, signing active, and DA custody verified

> **Do not generate session keys, fund, or register a validator account yet.** Wait until you pass Step 3 and receive seat confirmation on your GitHub issue.

---

### Step 3: Run the Keyless Testnet Host Check (Archive Observer)

This step uses **no keys, wallet, stake, or signing**. It proves your Linux `amd64` host (with Docker Engine 28+ and open inbound TCP `30333`) can sync `flop_testnet`, survive a restart with the same peer ID, and accept peers.

1. Download the raw chain spec `flop_testnet-918abd58fb16306b.raw.json` from [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1), save it as `chain.raw.json`, and verify its SHA-256 checksum:
   ```bash
   echo "485ecb44635609ab261ea3002c3c9fdc7a5dab38caf28a86f654cadf443893be  chain.raw.json" | sha256sum -c -
   ```
2. Start the pinned keyless archive observer container (RPC strictly bound to `127.0.0.1:9944`, P2P on `0.0.0.0:30333`):
   ```bash
   IMAGE=ghcr.io/flop-labs/flop-core/node-testnet:v0.1.486@sha256:811c84ccc5c49a5608da8d5aaef16f6b076b70b9b7bc26f7a292445c391711ea
   docker pull "$IMAGE"
   docker run -d --name flop-testnet-observer --restart unless-stopped --entrypoint zkv-relay \
     -v flop-testnet-data:/data -v "$PWD/chain.raw.json:/spec/chain.raw.json:ro" \
     -p 127.0.0.1:9944:9944 -p 0.0.0.0:30333:30333 "$IMAGE" \
     --chain /spec/chain.raw.json --base-path /data --listen-addr /ip4/0.0.0.0/tcp/30333 \
     --public-addr /ip4/<YOUR_PUBLIC_IPV4>/tcp/30333 \
     --rpc-port 9944 --rpc-external --rpc-methods safe \
     --no-prometheus --no-telemetry --no-mdns --state-pruning archive --blocks-pruning archive
   ```
3. Wait a few minutes to sync from genesis, then verify locally:
   ```bash
   rpc() {
     curl -s -H 'content-type: application/json' \
       -d "{\"id\":1,\"jsonrpc\":\"2.0\",\"method\":\"$1\",\"params\":${2:-[]}}" \
       http://127.0.0.1:9944 | jq -r .result
   }
   rpc chain_getBlockHash '[0]'          # Must equal 0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800
   rpc system_health                     # Must show positive peers and isSyncing: false
   rpc system_localPeerId                # Record peer ID before restart
   ```
4. Pick a finalized height a few blocks below head and verify `rpc chain_getBlockHash '[<height>]'` matches the same RPC call against `https://testnet.flop.network/`.
5. Restart the observer with the same data volume and verify the peer ID is unchanged and finalized height keeps advancing:
   ```bash
   docker restart flop-testnet-observer
   rpc system_localPeerId
   ```
6. From a separate external network, verify P2P reachability:
   ```bash
   nc -vz <YOUR_PUBLIC_IPV4> 30333
   ```
7. Post your public receipt on your GitHub registration issue: image digest, genesis hash, both `(height, block_hash, UTC time)` pairs before and after restart, peer ID before and after restart, external TCP `30333` reachability result, and provider/region. **Never post seeds, keystores, or node-key files.**

---

### Step 4: Wait for Seat Confirmation, Then Deploy the Validator Bundle

Wait until FLOP operations confirms your Round 1 seat on your registration issue. Once confirmed:

1. Stop and remove the observer container before starting the validator Compose stack (they share host ports; delete the observer volume `flop-testnet-data` after the validator join finishes syncing):
   ```bash
   docker rm -f flop-testnet-observer
   ```
2. Create a dedicated validator `sr25519` wallet (separate from any agent or miner wallet):
   ```bash
   mkdir -p secrets/flop-validator-wallet && chmod 700 secrets secrets/flop-validator-wallet
   npx --yes --package @flop-labs/cli@0.11.0 flop keys generate \
     --type sr25519 \
     --out secrets/flop-validator-wallet/keystore.json \
     --password-env FLOP_KEY_PASSWORD
   chmod 600 secrets/flop-validator-wallet/keystore.json
   ```
3. Download and verify the official validator bundle from [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1) (or any newer operator-approved bundle named on your seat confirmation):
   - File: `validator-public-testnet-0.5.0-testnet.3.tar.gz`
   - SHA-256: `001821ee06b5309c62eaf12789845466eb823347787bf439f4b83bd2cf863004`
   - Official bootnodes:
     - EU: `/dns4/boot-eu-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDAiKaoMzEWHJBaRuGcgfdZCv4YH8MeH893p5rvXbPCmy`
     - SG: `/dns4/boot-sg-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDjyav9hUeEmcYwr1XZ3AG8XtohQQDegW2cBYWsz6HSSR`
   - Optional snapshot check: `curl -s https://snapshots.flop.network/testnet/archive/latest.json`
4. Sync the validator + DA services, ensure filtered DA port `7001` is reachable as instructed while RPC `9944`, metrics `9615`, and raw DA `7000` remain private, then rotate hot session keys locally:
   ```bash
   curl -s -H "Content-Type: application/json" \
     -d '{"id":1,"jsonrpc":"2.0","method":"author_rotateKeys","params":[]}' \
     http://127.0.0.1:9944
   ```
5. Follow the activation steps on your GitHub issue and verify your active validator status at https://docs.flop.network/operators?network=testnet and https://testnet.flopscan.io/.

---

## Security, Upgrades, and Uptime Checklist

- **Never expose RPC (`9944`), metrics (`9615`), or raw DA (`7000`) publicly.**
- **Never run the same validator session keys on two servers at once.** Double-signing causes severe equivocation slashing.
- **Upgrade one validator at a time:** Coordinate with operations so online voting weight stays above two-thirds, back up database/keystore/DA custody data, and never discard DA custody data backing a live lease ([Upgrade Guide](https://docs.flop.network/docs/upgrade)).
- **Enable NTP (`chrony` or `systemd-timesyncd`):** 1-second BABE slots are sensitive to clock drift.
- **Monitor disk, peers, and finality:** Alert at 80% NVMe usage, dropped peers, or stalled finalized height.

---

## Common Problems and Fixes

| Problem | Cause | Fix |
|---|---|---|
| Zero peers after startup | Inbound/outbound TCP `30333` blocked or wrong bootnode | Open TCP `30333` in firewall/cloud security group and verify EU/SG bootnode multiaddrs |
| Genesis hash mismatch | Loaded devnet chain spec instead of `flop_testnet` | Verify `chain.raw.json` SHA-256 `485ecb44...` and genesis `0x918abd58...` |
| Peer ID changed after restart | Ephemeral container storage instead of persistent `-v flop-testnet-data:/data` | Mount a persistent Docker volume so the node key persists across restarts |
| Port conflict when starting validator Compose | Keyless observer container still running on `9944`/`30333` | Run `docker rm -f flop-testnet-observer` first |
| Validator sponsor status shows `automatic_full` or `low_balance` | Sponsored set exceeds `< 1/3` auto-sponsorship rule or sponsor wallet waiting for top-up | Wait for operations review and seat confirmation on your `operator-application.yml` issue |

Full verified links directory: [docs/official-links.md](official-links.md).
