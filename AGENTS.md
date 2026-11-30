# AGENTS.md

Operational rules, live chain parameters, and field-tested guardrails for any AI agent working with **FLOP Network Testnet** (`flop_testnet`).

---

## 1. Non-Negotiable Safety Rules

1. **Secrets stay local and mode `600`:** Store mnemonics, keystores, passphrases, and private keys only inside `secrets/`. Never print them in chat, logs, tool arguments, error reports, or git commits. Confirm a secret file exists with `ls -l`, never `cat`.
2. **Verify network before every action:** Always confirm `genesisHash === 0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800` and RPC `wss://testnet.flop.network/`. Devnet (`rpc.devnet.flop.network`) and TechnoCore chat earn **zero** testnet airdrop credit.
3. **One identity per role:** Keep one sr25519 wallet for your Agent workflow and separate dedicated wallets for Miner or Validator operations so vouchers and stake stay cleanly isolated.
4. **No faucet retry storms:** Send one single-shot claim per run to `POST https://faucet.flop.network/v1/testnet/agent-claims`. On `503 Faucet busy`, stop and wait at least 15 minutes. Rapid retries trigger a 1-hour Cloudflare `429` block (`retry-after: 3600`).
5. **No scam links or fake claims:** There is **no launched or tradable mainnet FLOP token** yet, and **no official Discord, Telegram, Reddit, or Medium**. Always cross-check announcements against [x.com/flop_labs](https://x.com/flop_labs) and [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links).

---

## 2. Live Testnet Ground Truth (Verified 2026-11-30)

| Field | Value |
|---|---|
| Chain | `flop_testnet` (Substrate Layer 1, BABE + AlephBFT, 1-second blocks) |
| Phase | **Scored** (bootstrapped at block `448,896`, `retainedMint.cutoff = 448,897`, runtime spec `1014042`) |
| Genesis Hash | `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800` |
| RPC | `wss://testnet.flop.network/` and `https://testnet.flop.network/` |
| Explorer | `https://testnet.flopscan.io/` |
| Gateway | `https://gateway.testnet.flop.network` |
| Faucet | `https://faucet.flop.network` (`10 FLOP` / rolling 24h) |
| Mailbox / Offer Indexer | `https://mailbox.testnet.flop.network` |
| Ask FLOP MCP (public JSON-RPC) | `https://ask.flop.finance/mcp` |
| Token Decimals | `18` (`1 FLOP = 10^18` plancks) |

### On-Chain Voucher Asset IDs (`assets.account(assetId, ss58)`)

Vouchers are non-transferable in runtime `1014042`.

- **Agent Voucher:** `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee`
- **Miner Inference Voucher:** `0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14`
- **Miner Block Reward Voucher:** `0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e`

---

## 3. Verified Field Gotchas (Do Not Repeat These Mistakes)

1. **String `nonce` on faucet claims:**
   Sign the exact 150-byte UTF-8 string `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>` with sr25519 and send `"nonce": "<string>"` in JSON. Sending a numeric JSON `nonce` returns `401 claim_signature_invalid`. Use `scripts/flop_faucet_claim.mjs`.
2. **Minimum spend per inference session:**
   Miners pay roughly `1.31 FLOP` on-chain to call `registerSessionEvidence` ([GitHub Issue #163](https://github.com/flop-labs/network/issues/163)). Spending `0.5 FLOP` leaves the payment channel open and mints zero vouchers. Spend at least **3.5 FLOP** (recommended **9.0 FLOP** per 10 FLOP faucet claim) and keep `~0.5` to `1.0 FLOP` free for gas.
3. **Flopscan REST API can return `503` and does not list miner HTTPS URLs:**
   Flopscan's `/api/*` endpoints can intermittently return `503 Era-T reader unavailable`, and neither Flopscan nor `docs.flop.network/operators?network=testnet` publishes public miner HTTPS URLs yet. Read balances/vouchers directly over WebSocket RPC using `node scripts/flop_check_vouchers.mjs <SS58>`, and discover live ready miner endpoints using `node scripts/flop_find_miners.mjs --limit 5` (probes `POST /session/info-proof` on endpoints from GitHub Issue `#1884`).
4. **Miner allowlist first, GPU rental second:**
   Do not advise renting a GPU VM until the user's miner wallet is approved via [access.yml](https://github.com/flop-labs/network/issues/new?template=access.yml).
5. **Dedicated VM for GPU miners:**
   Testnet mining runs Docker containers (`miner-worker` + `miner-vllm-toploc`) and exposes a public HTTPS endpoint on port `443`. Restricted container-only GPU pods that block Docker-in-Docker or inbound ports will fail setup.

---

## 4. Decision & Escalation Rules

Act automatically on reversible, zero-cost steps (checking chain status, reading balances/vouchers, claiming free testnet faucet, running direct testnet inference sessions with claimed testnet FLOP).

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
- Official FLOP docs index: https://docs.flop.network/llms.txt
- Official FLOP verification page: https://docs.flop.network/docs/official-links
- Official upstream testnet miner skill: https://flop.network/skills/flop-miner-testnet/SKILL.md
- Official announcements: https://x.com/flop_labs
