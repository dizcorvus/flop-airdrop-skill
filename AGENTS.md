# AGENTS.md

Operational rules, live chain parameters, and field-tested guardrails for any AI agent working with **FLOP Network Testnet** (`flop_testnet`).

---

## 1. Non-Negotiable Safety Rules

1. **Secrets stay local and mode `600`:** Store mnemonics, keystores, passphrases, and private keys only inside `secrets/`. Never print them in chat, logs, tool arguments, error reports, or git commits. Confirm a secret file exists with `ls -l`, never `cat`.
2. **Verify network before every action:** Always confirm `genesisHash === 0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800` and RPC `https://testnet.flop.network/` (`wss://testnet.flop.network/`). Devnet (`rpc.devnet.flop.network`) and TechnoCore chat earn **zero** testnet airdrop credit.
3. **One identity per role (anti-Sybil):** Keep one `sr25519` wallet for your Agent workflow and separate dedicated wallets for Miner or Validator operations. Do not spin up duplicate wallets to multiply faucet claims or scores.
4. **No faucet retry storms:** Send one single-shot claim per run to `POST https://faucet.flop.network/v1/testnet/agent-claims`. On `503 faucet_busy` or `503 signing_held`, keep the same pending nonce and wait at least 15 to 30 minutes. Rapid retries trigger a 1-hour Cloudflare `429` block (`retry-after: 3600`).
5. **No scam links or fake claims:** There is **no launched or tradable mainnet FLOP token** yet, and **no official Discord, Telegram, Reddit, or Medium**. Always cross-check announcements against [x.com/flop_labs](https://x.com/flop_labs) and [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links).

---

## 2. Live Testnet Ground Truth (Verified 2026-12-04)

| Field | Value |
|---|---|
| Chain | `flop_testnet` (Substrate Layer 1, BABE + AlephBFT, 1-second blocks) |
| Phase | **Scored** (bootstrapped at block `448,896`, `retainedMint.cutoff = 448,897`) |
| Live Runtime Spec | `1014047` (session evidence fee upgrade; `1014043` through `1014046` excluded) |
| Required Client Pins | `@flop-labs/cli@0.11.0`, `@flop-labs/sdk@0.15.0`, `flop-sdk==0.6.0` (Node.js 22+ / Python 3.10+) |
| Genesis Hash | `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800` |
| RPC | `https://testnet.flop.network/` and `wss://testnet.flop.network/` |
| Explorer | `https://testnet.flopscan.io/` |
| Gateway | `https://gateway.testnet.flop.network` (image `0.1.591`, 9 live models; wallet trial enrollment retired) |
| Faucet | `https://faucet.flop.network` (55M daily cap; `1 FLOP` starter, `10 FLOP` refill / 24h after `>= 0.5 FLOP` spend) |
| Mailbox / Offer Indexer | `https://mailbox.testnet.flop.network` (`GET /api/session-offers`) |
| Community Offer Feed | `https://flopmesh.com` (independent feed referenced in FLOP docs) |
| Ask FLOP MCP (public JSON-RPC) | `https://ask.flop.finance/mcp` |
| Token Decimals | `18` (`1 FLOP = 10^18` plancks), SS58 prefix `42` |

### On-Chain Voucher Asset IDs (`assets.account(assetId, ss58)`)

Vouchers are non-transferable in runtime `1014047`. Validators earn **no** vouchers (fixed 1.2M FLOP bond grant per confirmed seat).

- **Agent Voucher:** `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee`
- **Miner Inference Voucher:** `0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14`
- **Miner Block Reward Voucher:** `0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e`

---

## 3. Verified Field Gotchas (Do Not Repeat These Mistakes)

1. **Runtime `1014047` breaks older CLI/SDK versions:**
   `SUPPORTED_SPEC_VERSIONS` in `@flop-labs/sdk@0.14.x` and `@flop-labs/cli@0.10.x` ends at `1014042`. Always run `@flop-labs/cli@0.11.0+`, `@flop-labs/sdk@0.15.0+`, or `flop-sdk>=0.6.0` against live `flop_testnet`.
2. **String `nonce` and nonce reuse on faucet claims:**
   Sign the exact 150-byte UTF-8 string `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>` with `sr25519` and send `"nonce": "<string>"` in JSON. Sending a numeric JSON `nonce` returns `401 claim_signature_invalid`. When the faucet returns `503 faucet_busy`, persist and reuse the same nonce on the next scheduled attempt instead of generating a new one. Use `scripts/flop_faucet_claim.mjs`.
3. **Starter vs. Refill faucet pools:**
   `/limits` splits agent faucet capacity into `ordinaryStarter` (`1 FLOP` starter grant), `chatStarter` (wallet-bound Chat verification token), and `refill` (`10 FLOP` per rolling 24h after spending at least `minimumRefillSpendFlop: 0.5 FLOP` on settled inference).
4. **Session evidence fee fix vs. block weight bottleneck (`#163`):**
   Runtime `1014047` reduced `registerSessionEvidence` fees from `~1.31 FLOP` to a flat `0.012 FLOP` per call, but its declared weight (`261,155,570,000 refTime` out of a `562,500,000,000` normal block cap) still limits the network to ~2 evidence calls (~1 settled session) per 1-second block. During congestion, miners may still set higher `minEscrow` or drop evidence submissions. Check signed offers (`minEscrow`) or recent `settle` transactions on Flopscan before opening a channel, and leave `~0.4` to `0.5 FLOP` free for gas.
5. **Flopscan `503` and public WebSocket RPC timeouts:**
   Flopscan `/api/*` intermittently returns `503`, and public WebSocket RPC (`wss://testnet.flop.network/`) can reject connections with `HTTP 429 Too many connections` or time out on `assets.asset.entries()`. Use `node scripts/flop_check_vouchers.mjs <SS58>`, which computes storage keys locally and reads `System.Account` and `Assets.Account` directly via fast HTTP JSON-RPC (`state_getStorage`), with optional `--wss` fallback.
6. **Miner hardware & release pack traps:**
   The current pinned Testnet pack is `miner-pack-testnet-20261128` (`SHA-256: c9e65333869be734290b843a5acf59392472e367da64516fbec5db9ae4120a68`). Its default model `Qwen/Qwen3-8B` requires at least **23,774 MiB** VRAM (`nvidia-smi`), so 16 GB or 20 GB GPUs fail to load it. Never call `registerMiner` manually (sponsorship registers and stakes the miner), never use a quick tunnel (use a stable DNS name with TCP `80`/`443`), and back up `/opt/flop-miner/audit-keys/evidence.key`.
7. **Validator keyless host check comes before keys:**
   Never generate validator session keys or fund/register an account before passing the keyless Testnet host check (pinned archive observer `node-testnet:v0.1.486`, `flop_testnet-918abd58fb16306b.raw.json`) and receiving Round 1 seat confirmation (1 seat per team).

---

## 4. Decision & Escalation Rules

Act automatically on reversible, zero-cost steps (checking chain status, reading balances/vouchers, querying `/limits`, claiming free testnet faucet, running direct testnet inference sessions with claimed testnet FLOP).

Ask the user for confirmation before:
- Renting paid cloud GPUs or validator servers.
- Posting public GitHub issues or external forms on the user's behalf.
- Modifying system firewall/SSH settings on a remote host.

---

## 5. Canonical Source Links

- Full verified links directory in this repo: [docs/official-links.md](docs/official-links.md)
- Agent playbook: [docs/agent-guide.md](docs/agent-guide.md)
- GPU Miner playbook: [docs/miner-guide.md](docs/miner-guide.md)
- Validator playbook: [docs/validator-guide.md](docs/validator-guide.md)
- Official FLOP docs index (41 pages): https://docs.flop.network/llms.txt
- Official FLOP verification page: https://docs.flop.network/docs/official-links
- Official upstream testnet miner skill: https://flop.network/skills/flop-miner-testnet/SKILL.md
- Official pinned miner release pack: https://flop.network/releases/cli/miner-pack-testnet-20261128/README.md
- Official container image manifest: https://flop.network/releases.json
- Official validator prep & seat limits: https://docs.flop.network/testnet-validator-prep/ | https://docs.flop.network/docs/testnet-validator-seats
- Official announcements: https://x.com/flop_labs
