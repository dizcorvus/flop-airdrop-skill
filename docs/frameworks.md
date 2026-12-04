# Framework and Agent Setup Guide

How to load this FLOP Testnet skill into your AI agent framework and connect the official **Ask FLOP MCP** server for live protocol Q&A.

---

## 1. OpenBot / Claude Code / Codex / OpenClaw

Any agent that follows the standard `SKILL.md` or `AGENTS.md` convention can install this repository directly:

```bash
curl -sSL https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.sh | bash
```

Or copy the folder into your agent's local skills directory:

```bash
git clone https://github.com/dizcorvus/flop-airdrop-skill.git ~/.agents/skills/flop-airdrop-skill
```

When starting a task, prompt your agent with:
> "Read `SKILL.md` and `AGENTS.md` in `flop-airdrop-skill`, then set up my FLOP Testnet Agent workflow (or GPU Miner / Validator workflow)."

For Claude Code or Codex integrations using `@flop-labs/cli`, choose an explicit payment mode via `--pay api-key`, `--pay wallet`, or `--pay agent-key` (see [docs.flop.network/docs/payment-modes](https://docs.flop.network/docs/payment-modes)). Note that wallet trial enrollment (`/v1/enroll/wallet/*`) is retired on Devnet and Testnet.

---

## 2. Cursor and Windsurf

1. Clone this repository into your workspace (or reference it as an external docs folder).
2. Point Cursor Rules or Windsurf Rules to:
   - `AGENTS.md` (operational guardrails and live `1014047` chain constants)
   - `SKILL.md` (step-by-step interactive onboarding and execution playbook)
   - `docs/official-links.md` (verified URLs, endpoints, and container digests)
3. Add `https://docs.flop.network/llms.txt` as an indexed documentation URL so the IDE always sees all 41 published official FLOP docs pages.

---

## 3. Connect the Official Ask FLOP MCP Server

FLOP Labs hosts a public, no-auth JSON-RPC Model Context Protocol (MCP) server backed by all 41 published official FLOP docs:

- **Endpoint:** `https://ask.flop.finance/mcp`
- **Web UI:** https://ask.flop.finance
- **Source corpus:** https://docs.flop.network/llms.txt

Example MCP client configuration:

```json
{
  "mcpServers": {
    "ask-flop": {
      "url": "https://ask.flop.finance/mcp"
    }
  }
}
```

Use Ask FLOP MCP whenever you need to double-check a protocol parameter, upgrade notice, or economics rule against official published text.

---

## 4. Official FLOP SDKs for Custom Agent Code (Verified 2026-12-04)

Runtime `1014047` requires `@flop-labs/cli@0.11.0+`, `@flop-labs/sdk@0.15.0+`, or `flop-sdk>=0.6.0` (Node.js 22+ / Python 3.10+):

- **CLI:** `npm install -g @flop-labs/cli@0.11.0` ([npm](https://www.npmjs.com/package/@flop-labs/cli))
- **TypeScript SDK:** `npm install @flop-labs/sdk@0.15.0` ([npm](https://www.npmjs.com/package/@flop-labs/sdk))
- **Gateway Client:** `npm install @flop-labs/client@0.2.3` ([npm](https://www.npmjs.com/package/@flop-labs/client))
- **Shared Contracts:** `npm install @flop-labs/contracts@0.1.3` ([npm](https://www.npmjs.com/package/@flop-labs/contracts))
- **Pi Package:** `npm install @flop-labs/pi@0.3.6` ([npm](https://www.npmjs.com/package/@flop-labs/pi))
- **Python SDK:** `pip install flop-sdk==0.6.0` ([PyPI](https://pypi.org/project/flop-sdk/))

Full SDK reference: https://docs.flop.network/docs/sdk-references

---

## 5. Safe Automation Checklist for Autonomous Agents

- Keep `secrets/` outside version control and set `chmod 600` on every keystore, mnemonic, and passphrase file.
- Never print `keystore.json`, mnemonics, or passphrases in agent logs or chat replies.
- Use a single state-machine scheduler (`once` at `T_claim + 24h + 2m` after success, `interval` 30m on `503` while reusing `pending-nonce.txt`, `once` at `now + retryAfterSeconds + 2m` on `429`) rather than overlapping cron jobs that trigger Cloudflare `429` blocks.
- Log every settled session locally (timestamp, claim tx, miner SS58, channel ID, settle tx, updated Agent Voucher balance).
