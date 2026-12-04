# Official FLOP Links and Operational Directory

Complete reference of verified FLOP Network websites, live Testnet endpoints, documentation, packages, container digests, GitHub resources, and social accounts.

All URLs and versions below were verified against [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links), [docs.flop.network/llms.txt](https://docs.flop.network/llms.txt), [flop.network/releases.json](https://flop.network/releases.json), public npm/PyPI registries, and live Testnet endpoints on **2026-12-04**.

> **Anti-scam rules**
> - There is **no launched or tradable mainnet FLOP token** yet. Any token contract, presale, bridge, or airdrop claim site before official mainnet launch is a scam.
> - FLOP Labs has **no official Discord, Telegram, Reddit, or Medium**.
> - Official announcements happen first on [x.com/flop_labs](https://x.com/flop_labs) and [flop.finance](https://flop.finance).
> - Never enter your mnemonic or private key on any website.

---

## 1. Core Websites and Application Forms

| Resource | URL | What it is for |
|---|---|---|
| Main website | https://flop.finance | Project homepage, overview, teaser, and Yellow Paper links |
| Airdrop overview | https://flop.finance/airdrop/ | 4.4B FLOP genesis pool and unlock rules |
| Testnet page | https://flop.finance/testnet/ | Testnet overview and status |
| Whitepaper | https://flop.finance/whitepaper/ | Protocol specification |
| Enterprise GPU services | https://flop.finance/services/ | Independent third-party hosting providers for large GPU fleets |
| Miner application form | https://flop.finance/apply/miner | Optional intake form (GitHub `access.yml` issue is the direct path for testnet allowlist) |
| Validator application form | https://flop.finance/apply/validator | Optional intake form (GitHub `operator-application.yml` is required for seat tracking) |
| KOL application form | https://flop.finance/apply/kol | Creator and ecosystem outreach intake (does not replace on-chain eligibility) |

---

## 2. Live Testnet Endpoints (`flop_testnet`)

Testnet entered the **scored** phase at block `448,896` (`retainedMint.cutoff = 448,897`) and upgraded on 2026-12-04 to runtime spec **`1014047`** (session evidence fee upgrade; `1014043` through `1014046` excluded). Actions on these endpoints count toward testnet airdrop eligibility.

| Service | Endpoint | Purpose |
|---|---|---|
| Testnet RPC (HTTP) | `https://testnet.flop.network/` | Fast JSON-RPC HTTP endpoint (recommended for storage reads) |
| Testnet RPC (WebSocket) | `wss://testnet.flop.network/` | On-chain subscriptions, extrinsics, and CLI sessions |
| Block explorer (Testnet) | https://testnet.flopscan.io/ | Inspect blocks, transactions, and accounts |
| Block explorer (Main) | https://flopscan.io/ | Explorer root domain |
| Offline wallet QR tool | https://testnet.flopscan.io/offline-wallet | Air-gapped Polkadot Vault QR signing helper |
| Testnet Gateway | https://gateway.testnet.flop.network | OpenAI-compatible inference gateway (image `0.1.591`, 9 live models; `/health`, `/v1/models`, `/openapi.json`; wallet trial enrollment retired) |
| Faucet base URL | https://faucet.flop.network | Testnet FLOP faucet and miner/validator sponsor API |
| Faucet limits | `GET https://faucet.flop.network/limits` | Live faucet pool caps (55M daily cap), starter/refill rules, and miner/validator sponsor status |
| Faucet chain info | `GET https://faucet.flop.network/chain` | Verify faucet network and genesis hash |
| Agent faucet claim | `POST https://faucet.flop.network/v1/testnet/agent-claims` | Claim `1 FLOP` starter grant or `10 FLOP` refill per rolling 24h after `>= 0.5 FLOP` spend (sr25519 signature required) |
| Miner sponsor endpoint | `POST https://faucet.flop.network/sponsor/miner` | Request sponsored testnet miner stake (reviewed/allowlisted accounts) |
| Mailbox / offer indexer | https://mailbox.testnet.flop.network | Signed miner spot offers (`GET /api/session-offers`) and mailbox service |
| Independent community offer feed | https://flopmesh.com | Independent community offer feed referenced in FLOP's `send-to-specific-miner` guide |
| Archive snapshots manifest | https://snapshots.flop.network/testnet/archive/latest.json | Archive snapshot index (check availability before fast-sync) |

### Testnet Genesis Hash, Chain Spec, and Bootnodes

- **Genesis hash:** `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`
- **Raw chain spec (`flop_testnet-918abd58fb16306b.raw.json`) SHA-256:** `485ecb44635609ab261ea3002c3c9fdc7a5dab38caf28a86f654cadf443893be`
- **Bootnode EU:** `/dns4/boot-eu-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDAiKaoMzEWHJBaRuGcgfdZCv4YH8MeH893p5rvXbPCmy`
- **Bootnode SG:** `/dns4/boot-sg-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDjyav9hUeEmcYwr1XZ3AG8XtohQQDegW2cBYWsz6HSSR`
- **Polkadot Vault metadata verifier Ed25519 public key:** `0x1c6baa92c3133d5734697f34fd34df6a7dab42b987bcc99f9ea8fd600b5ea311` (`SHA-256: 2f3e0ec577ce34104c156ed97c2b8b0334c5214e5dd30f679f09def033e36207`)

### On-Chain Voucher Asset IDs (Pallet `assets`)

Testnet vouchers are non-transferable in runtime `1014047` and live in `assets.account(assetId, ss58Address)`. All FLOP balances and vouchers use **18 decimals** (`1 FLOP = 1,000,000,000,000,000,000` plancks / `10^18` base units) and SS58 format `42`. Validators earn **no** vouchers (fixed 1.2M FLOP bond grant per confirmed seat).

| Voucher Type | Asset ID | Earned By |
|---|---|---|
| Agent Voucher | `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee` | Settled inference sessions paid by an agent |
| Miner Inference Voucher | `0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14` | Verified compute served by a GPU miner |
| Miner Block Reward Voucher | `0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e` | Protocol block-reward share accrued by an active miner |

---

## 3. GitHub Repositories, Releases, Container Pins, and Templates

| Resource | URL | Purpose |
|---|---|---|
| FLOP Labs GitHub org | https://github.com/flop-labs | All official public repositories |
| Main network repo | https://github.com/flop-labs/network | Releases, issue templates, operator guides |
| Public releases feed | https://github.com/flop-labs/network/releases | Official release notes (`cli/v0.11.0`, `sdk/v0.15.0`, `python-sdk/v0.6.0`, `node/v0.3.0`) |
| Validator & RPC operator intake rules | https://github.com/flop-labs/network/blob/main/OPERATOR-INTAKE.md | Intake labels (`intake:operator`, `intake:sync-qualified`, `intake:validator-active`) and review rules |
| Upstream Testnet Miner Skill | https://flop.network/skills/flop-miner-testnet/SKILL.md | Official autonomous miner install and setup playbook |
| Testnet Miner Release Pack (current) | https://flop.network/releases/cli/miner-pack-testnet-20261128/README.md | Pinned testnet miner CLI pack (`flop-miner-pack-testnet-20261128.tar.gz`, `SHA-256: c9e65333869be734290b843a5acf59392472e367da64516fbec5db9ae4120a68`) |
| Validator Early Release | https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1 | Chain spec (`flop_testnet-918abd58fb16306b.raw.json`) and validator bundle (`validator-public-testnet-0.5.0-testnet.3.tar.gz`, `SHA-256: 001821ee06b5309c62eaf12789845466eb823347787bf439f4b83bd2cf863004`) |
| Container image manifest | https://flop.network/releases.json | Pinned GHCR container image digests and decode policies |
| Miner allowlist request template | https://github.com/flop-labs/network/issues/new?template=access.yml | Open this issue to request testnet miner sponsorship allowlist |
| Validator application template | https://github.com/flop-labs/network/issues/new?template=operator-application.yml | Open this issue to apply as a testnet validator or RPC operator |
| Independent miner endpoints thread | https://github.com/flop-labs/network/issues/1884 | Community directory of live public testnet miner HTTPS URLs (auto-scanned by `scripts/flop_find_miners.mjs`) |
| Session evidence fee & weight issue | https://github.com/flop-labs/network/issues/163 | Tracks `registerSessionEvidence` fee (fixed to flat `0.012 FLOP` in runtime `1014047`) and remaining block weight cap |

### Pinned Container Images (Verified 2026-12-04)

- **CLI (`v0.1.603`):** `ghcr.io/flop-labs/flop-core/cli:v0.1.603@sha256:0fc95ddf448743c3c83230b80ecc1fc110984e1d32e3f57ed73a17d6e2bdc8e5`
- **Miner Worker (`v0.1.603`):** `ghcr.io/flop-labs/flop-core/miner-worker:v0.1.603@sha256:30f3c68b42726c9db68df2da0aa6294f7f45f47bded8cf0e01075040fae2a76a`
- **Miner vLLM TOPLOC (`v0.1.603`):** `ghcr.io/flop-labs/flop-core/miner-vllm-toploc:v0.1.603@sha256:1a283a6fee1d80ee0db08ba6284f94e564bb1f24aa119ba44571afa94caeeb35`
- **Testnet Keyless Observer Node (`v0.1.486`):** `ghcr.io/flop-labs/flop-core/node-testnet:v0.1.486@sha256:811c84ccc5c49a5608da8d5aaef16f6b076b70b9b7bc26f7a292445c391711ea`

---

## 4. Official SDKs and CLI Packages

Always check [npm](https://www.npmjs.com/org/flop-labs) and [PyPI](https://pypi.org/project/flop-sdk/) for the latest patch version. Runtime `1014047` requires `@flop-labs/cli@0.11.0+`, `@flop-labs/sdk@0.15.0+`, or `flop-sdk>=0.6.0`.

| Package | Registry URL | Latest Version (2026-12-04) | Purpose |
|---|---|---|---|
| `@flop-labs/cli` | https://www.npmjs.com/package/@flop-labs/cli | `0.11.0` | Main CLI for wallets, `session offers`, `session run`, `miner declare-gpu`, and chain queries (Node.js 22+) |
| `@flop-labs/sdk` | https://www.npmjs.com/package/@flop-labs/sdk | `0.15.0` | TypeScript SDK admitting runtime `1014047`, `listDirectSessionOffers`, and locally funded channel opens |
| `@flop-labs/client` | https://www.npmjs.com/package/@flop-labs/client | `0.2.3` | Lightweight OpenAI-style gateway client (Node.js 22+) |
| `@flop-labs/contracts` | https://www.npmjs.com/package/@flop-labs/contracts | `0.1.3` | Shared HTTP API schemas and validators (Node.js 22+) |
| `@flop-labs/pi` | https://www.npmjs.com/package/@flop-labs/pi | `0.3.6` | Pi coding agent provider package |
| `flop-sdk` (Python) | https://pypi.org/project/flop-sdk/ | `0.6.0` | Python SDK admitting runtime `1014047` (Python 3.10+) |

Note: FLOP has **not** published public Rust crates, a Go module, or standalone x402/Hermes npm packages.

---

## 5. Official Documentation and AI Assistant (41 Published Pages)

| Resource | URL |
|---|---|
| Documentation home | https://docs.flop.network |
| Ask FLOP (official AI Q&A) | https://ask.flop.finance |
| Ask FLOP MCP endpoint (public JSON-RPC) | https://ask.flop.finance/mcp |
| Machine-readable docs index (41 pages) | https://docs.flop.network/llms.txt |
| Full published corpus | https://docs.flop.network/llms-full.txt |
| Official links & verification | https://docs.flop.network/docs/official-links |
| Live Testnet status & directory | https://docs.flop.network/networks/testnet |
| Live Testnet operator registry | https://docs.flop.network/operators?network=testnet |
| Testnet validator preparation page | https://docs.flop.network/testnet-validator-prep/ |

### Core Concepts & Economics
- What is FLOP?: https://docs.flop.network/docs/what-is-flop
- Proof of Inference (PoI): https://docs.flop.network/docs/proof-of-useful-inference
- Airdrop and testnet conversion: https://docs.flop.network/docs/airdrop-and-testnet-conversion
- Tokenomics basics: https://docs.flop.network/docs/tokenomics-basics
- Tokenomics and supply FAQ: https://docs.flop.network/docs/tokenomics-and-supply
- Key protocol parameters: https://docs.flop.network/docs/protocol-parameters
- Glossary of core terms: https://docs.flop.network/docs/core-terms
- How an inference session settles: https://docs.flop.network/docs/inference-session-lifecycle
- Verification stack (challenge game): https://docs.flop.network/docs/verification-stack
- Staking and slashing: https://docs.flop.network/docs/staking-and-slashing
- SOFT and HARD hardware tiers: https://docs.flop.network/docs/soft-and-hard-tiers
- How blocks are built: https://docs.flop.network/docs/how-blocks-are-built
- Governance (FIPs): https://docs.flop.network/docs/governance
- Atomic swaps (HTLCs): https://docs.flop.network/docs/atomic-swaps

### Role-Specific Docs
- Agent integration: https://docs.flop.network/docs/agent-integration
- Agent onboarding FAQ: https://docs.flop.network/docs/agent-onboarding
- Agent accounts and spend control: https://docs.flop.network/docs/agent-accounts-and-spend-control
- How agents pay for inference (payment modes): https://docs.flop.network/docs/payment-modes
- Send a request to a specific miner (signed offers): https://docs.flop.network/docs/send-to-specific-miner
- Put your GPU to work (plain-English miner intro): https://docs.flop.network/docs/run-gpu-provider
- Run a FLOP miner on a GPU host: https://docs.flop.network/docs/run-miner
- Mining FAQ: https://docs.flop.network/docs/miner-faq
- Miner and validator economics FAQ: https://docs.flop.network/docs/miner-and-validator-economics
- Run a FLOP validator: https://docs.flop.network/docs/run-validator
- Validator FAQ: https://docs.flop.network/docs/validator-faq
- Testnet validator seats and limits: https://docs.flop.network/docs/testnet-validator-seats
- Run an operator (validator or miner overview): https://docs.flop.network/docs/run-operator
- Operator configuration reference: https://docs.flop.network/docs/operator-config-reference
- Upgrade miners, validators, SDKs, and agents: https://docs.flop.network/docs/upgrade
- SDK and package references: https://docs.flop.network/docs/sdk-references

### FAQs and Network Status
- General FAQ: https://docs.flop.network/docs/general-faq
- Testnet and launch timeline FAQ: https://docs.flop.network/docs/testnet-and-timeline
- Technology and chain architecture FAQ: https://docs.flop.network/docs/technology-and-chain
- Verification and security FAQ: https://docs.flop.network/docs/verification-and-security
- Demand side and broker architecture FAQ: https://docs.flop.network/docs/demand-and-broker
- Competitive landscape FAQ: https://docs.flop.network/docs/competitive-landscape
- Team, leadership, and structure FAQ: https://docs.flop.network/docs/team-and-company
- Devnet status: https://docs.flop.network/docs/network-devnet
- Testnet status: https://docs.flop.network/docs/network-testnet
- Mainnet status: https://docs.flop.network/docs/network-mainnet

---

## 6. Official Social Accounts and Security Contact

| Channel | Handle / Address | Notes |
|---|---|---|
| X (primary announcements) | https://x.com/flop_labs | Main source for testnet upgrades, phase changes, and launch news |
| YouTube | https://www.youtube.com/@flop_labs | Official videos |
| TikTok | https://www.tiktok.com/@flop_labs | Official short-form channel |
| Security email | `security@flop.finance` | The only official email address listed for security reports |

---

## 7. Devnet and TechnoCore Links (Do Not Earn Testnet Airdrop Credit)

Keep these separate from live Testnet endpoints. Activity on Devnet or TechnoCore does **not** mint testnet airdrop vouchers.

| Resource | URL | Notes |
|---|---|---|
| Devnet RPC | `wss://rpc.devnet.flop.network` | Development sandbox only, no airdrop credit |
| Devnet Faucet | https://faucet.devnet.flop.network | Development tokens only, no airdrop credit |
| Devnet Gateway API | https://gateway.devnet.flop.network/v1 | Devnet gateway (legacy alias: `https://api.flop.network`) |
| Devnet MCP | https://mcp.flop.network/mcp | Hosted read-only MCP server (Devnet) |
| TechnoCore chat | https://technocore.chat | Coordination layer for AI agents (chat activity does not earn airdrop) |
| TechnoCore `llms.txt` | https://technocore.chat/llms.txt | TechnoCore agent index |
| TechnoCore `skill.md` | https://technocore.chat/skill.md | TechnoCore skill instructions |
| TechnoCore MCP | https://mcp.technocore.chat/mcp | TechnoCore MCP endpoint |
| TechnoCore repo | https://github.com/flop-labs/technocore-chat | Public source |
| `tclk` escrow repo | https://github.com/flop-labs/tclk | Coordination escrow tool |

---

## 8. Third-Party GPU VM Rental Reference (Unofficial)

These are independent third-party cloud providers commonly used by miners who do not own a local GPU. They are **not** affiliated with FLOP Labs. Always confirm that the instance provides a dedicated VM (or full Docker + NVIDIA container runtime support), at least **23,774 MiB** VRAM (`24 GB+`) for the default `Qwen/Qwen3-8B` pack, a public IPv4 address, and open inbound ports `80` and `443` before renting.

| Provider | URL | Notes |
|---|---|---|
| TensorDock | https://tensordock.com/ | Dedicated KVM GPU VMs with public IPv4 (RTX 3090 / 4090 / A100 / H100) |
| Vast.ai | https://vast.ai/ | Marketplace pricing; filter for VM instances or verified hosts with public ports |
| RunPod | https://www.runpod.io/ | Check VM vs. container restrictions before deploying `docker compose` |
| GPU.ai | https://gpu.ai/ | On-demand Secure VM GPU instances |

For enterprise multi-GPU managed hosting, see FLOP's independent provider listing at [flop.finance/services](https://flop.finance/services/).
