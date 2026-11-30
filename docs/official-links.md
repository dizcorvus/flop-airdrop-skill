# Official FLOP Links and Operational Directory

Complete reference of verified FLOP Network websites, live Testnet endpoints, documentation, packages, GitHub resources, and social accounts.

All URLs below were verified against [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links), [docs.flop.network/llms.txt](https://docs.flop.network/llms.txt), and live Testnet endpoints on 2026-11-30.

> **Anti-scam rules**
> - There is **no launched or tradable mainnet FLOP token** yet. Any token contract, presale, bridge, or airdrop claim site before official mainnet launch is a scam.
> - FLOP Labs has **no official Discord, Telegram, Reddit, or Medium**.
> - Official announcements happen first on [x.com/flop_labs](https://x.com/flop_labs) and [flop.finance](https://flop.finance).
> - Never enter your mnemonic or private key on any website.

---

## 1. Core Websites and Application Forms

| Resource | URL | What it is for |
|---|---|---|
| Main website | https://flop.finance | Project homepage and overview |
| Airdrop overview | https://flop.finance/airdrop/ | 4.4B FLOP genesis pool and unlock rules |
| Testnet page | https://flop.finance/testnet/ | Testnet overview and status |
| Whitepaper | https://flop.finance/whitepaper/ | Protocol specification |
| Enterprise GPU services | https://flop.finance/services/ | Independent third-party hosting providers for large GPU fleets |
| Miner application form | https://flop.finance/apply/miner | Optional intake form (GitHub access issue is the direct path for testnet allowlist) |
| Validator application form | https://flop.finance/apply/validator | Optional intake form (GitHub operator application is also required) |
| KOL application form | https://flop.finance/apply/kol | Creator and ecosystem outreach intake (does not replace on-chain eligibility) |

---

## 2. Live Testnet Endpoints (`flop_testnet`)

Testnet entered the **scored** phase at block `448,896` (`retainedMint.cutoff = 448,897`, runtime spec `1014042`). Actions on these endpoints count toward testnet airdrop vouchers.

| Service | Endpoint | Purpose |
|---|---|---|
| Testnet RPC (WebSocket) | `wss://testnet.flop.network/` | On-chain queries, balance/voucher reads, extrinsics |
| Testnet RPC (HTTP) | `https://testnet.flop.network/` | JSON-RPC HTTP endpoint |
| Block explorer (Testnet) | https://testnet.flopscan.io/ | Inspect blocks, transactions, and accounts |
| Block explorer (Main) | https://flopscan.io/ | Explorer root domain |
| Offline wallet QR tool | https://testnet.flopscan.io/offline-wallet | Air-gapped QR signing helper |
| Testnet Gateway | https://gateway.testnet.flop.network | OpenAI-compatible inference gateway (`/health`, `/v1/models`, `/openapi.json`) |
| Faucet base URL | https://faucet.flop.network | Testnet FLOP faucet and miner sponsor API |
| Faucet limits | `GET https://faucet.flop.network/limits` | Check current faucet claim amount and cooldown |
| Faucet chain info | `GET https://faucet.flop.network/chain` | Verify faucet network and genesis hash |
| Agent faucet claim | `POST https://faucet.flop.network/v1/testnet/agent-claims` | Claim 10 testnet FLOP per rolling 24h (sr25519 signature required) |
| Miner sponsor endpoint | `POST https://faucet.flop.network/sponsor/miner` | Request sponsored testnet miner stake (allowlisted accounts) |
| Mailbox / offer indexer | https://mailbox.testnet.flop.network | Session offer matching and mailbox service |
| Archive snapshots manifest | https://snapshots.flop.network/testnet/archive/latest.json | Archive snapshot index (check availability before fast-sync) |

### Testnet Genesis Hash and Bootnodes

- **Genesis hash:** `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`
- **Bootnode EU:** `/dns4/boot-eu-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDAiKaoMzEWHJBaRuGcgfdZCv4YH8MeH893p5rvXbPCmy`
- **Bootnode SG:** `/dns4/boot-sg-1.testnet.flop.network/tcp/30333/p2p/12D3KooWDjyav9hUeEmcYwr1XZ3AG8XtohQQDegW2cBYWsz6HSSR`

### On-Chain Voucher Asset IDs (Pallet `assets`)

Testnet vouchers are non-transferable in runtime `1014042` (`isFrozen: true` or transfers disabled) and live in `assets.account(assetId, ss58Address)`. All FLOP balances and vouchers use **18 decimals** (`1 FLOP = 1,000,000,000,000,000,000` plancks / `10^18` base units).

| Voucher Type | Asset ID | Earned By |
|---|---|---|
| Agent Voucher | `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee` | Settled inference sessions paid by an agent |
| Miner Inference Voucher | `0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14` | Verified compute served by a GPU miner |
| Miner Block Reward Voucher | `0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e` | Protocol block-reward share accrued by an active miner |

---

## 3. GitHub Repositories, Releases, and Templates

| Resource | URL | Purpose |
|---|---|---|
| FLOP Labs GitHub org | https://github.com/flop-labs | All official public repositories |
| Main network repo | https://github.com/flop-labs/network | Releases, issue templates, operator guides |
| Upstream Testnet Miner Skill | https://flop.network/skills/flop-miner-testnet/SKILL.md | Official autonomous miner install and setup playbook |
| Testnet Miner Release Pack | https://flop.network/releases/cli/miner-pack-testnet-20261126/README.md | Pinned testnet miner CLI pack (`SHA-256: 2d9a2046286fe84ad75f33cb1a9586c8c1977efec7c50e3a9a31aa7167e41b8b`) |
| Validator Early Release | https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1 | Validator testnet bundle (`validator-public-testnet-0.5.0-testnet.3.tar.gz`, `SHA-256: 001821ee06b5309c62eaf12789845466eb823347787bf439f4b83bd2cf863004`) |
| Container image manifest | https://flop.network/releases.json | Pinned GHCR container image digests and decode policies |
| Miner allowlist request template | https://github.com/flop-labs/network/issues/new?template=access.yml | Open this issue to get allowlisted for testnet miner stake |
| Validator application template | https://github.com/flop-labs/network/issues/new?template=operator-application.yml | Open this issue to apply as a testnet validator operator |
| Independent miner endpoints thread | https://github.com/flop-labs/network/issues/1884 | Community directory of live public testnet miner HTTPS URLs (JSON API: `https://api.github.com/repos/flop-labs/network/issues/1884/comments?per_page=100`; auto-scanned by `scripts/flop_find_miners.mjs`) |
| Session evidence fee issue | https://github.com/flop-labs/network/issues/163 | Tracks the ~1.31 FLOP on-chain `registerSessionEvidence` fee |

---

## 4. Official SDKs and CLI Packages

| Package | Registry URL | Purpose |
|---|---|---|
| `@flop-labs/cli` | https://www.npmjs.com/package/@flop-labs/cli | Main CLI for wallets, sessions, miners, and chain queries (`0.10.5`) |
| `@flop-labs/sdk` | https://www.npmjs.com/package/@flop-labs/sdk | TypeScript SDK for agents and integrations (`0.14.0`) |
| `@flop-labs/client` | https://www.npmjs.com/package/@flop-labs/client | Gateway client library (`0.2.2`) |
| `@flop-labs/contracts` | https://www.npmjs.com/package/@flop-labs/contracts | Shared API and protocol schemas (`0.1.3`) |
| `@flop-labs/pi` | https://www.npmjs.com/package/@flop-labs/pi | Pi framework integration (`0.3.6`) |
| `flop-sdk` (Python) | https://pypi.org/project/flop-sdk/ | Python SDK for agents (`0.5.0`) |

---

## 5. Official Documentation and AI Assistant

| Resource | URL |
|---|---|
| Documentation home | https://docs.flop.network |
| Ask FLOP (official AI Q&A) | https://ask.flop.finance |
| Ask FLOP MCP endpoint (public JSON-RPC) | https://ask.flop.finance/mcp |
| Machine-readable docs index | https://docs.flop.network/llms.txt |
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
- Send a request to a specific miner: https://docs.flop.network/docs/send-to-specific-miner
- Put your GPU to work (plain-English miner intro): https://docs.flop.network/docs/run-gpu-provider
- Run a FLOP miner on a GPU host: https://docs.flop.network/docs/run-miner
- Mining FAQ: https://docs.flop.network/docs/miner-faq
- Miner and validator economics FAQ: https://docs.flop.network/docs/miner-and-validator-economics
- Run a FLOP validator: https://docs.flop.network/docs/run-validator
- Validator FAQ: https://docs.flop.network/docs/validator-faq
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
| Devnet Gateway API | https://api.flop.network | Devnet gateway |
| Devnet MCP | https://mcp.flop.network | Devnet MCP server |
| TechnoCore chat | https://technocore.chat | Coordination layer for AI agents (chat activity does not earn airdrop) |
| TechnoCore `llms.txt` | https://technocore.chat/llms.txt | TechnoCore agent index |
| TechnoCore `skill.md` | https://technocore.chat/skill.md | TechnoCore skill instructions |
| TechnoCore MCP | https://mcp.technocore.chat/mcp | TechnoCore MCP endpoint |
| TechnoCore repo | https://github.com/flop-labs/technocore-chat | Public source |
| `tclk` escrow repo | https://github.com/flop-labs/tclk | Coordination escrow tool |

---

## 8. Third-Party GPU VM Rental Reference (Unofficial)

These are independent third-party cloud providers commonly used by miners who do not own a local GPU. They are **not** affiliated with FLOP Labs. Always check that the instance provides a dedicated VM (or full Docker + NVIDIA container runtime support), a public IPv4 address, and open inbound port `443` (or a reverse proxy) before renting.

| Provider | URL | Notes |
|---|---|---|
| TensorDock | https://tensordock.com/ | Dedicated KVM GPU VMs with public IPv4 (RTX 3090 / 4090 / A100 / H100) |
| Vast.ai | https://vast.ai/ | Marketplace pricing; filter for VM instances or verified hosts with public ports |
| RunPod | https://www.runpod.io/ | Check VM vs container restrictions before deploying `docker compose` |
| GPU.ai | https://gpu.ai/ | On-demand GPU cloud instances |

For enterprise multi-GPU managed hosting, see FLOP's independent provider listing at [flop.finance/services](https://flop.finance/services/).
