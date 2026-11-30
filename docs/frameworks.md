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

---

## 2. Cursor and Windsurf

1. Clone this repository into your workspace (or reference it as an external docs folder).
2. Point Cursor Rules or Windsurf Rules to:
   - `AGENTS.md` (operational guardrails and live chain constants)
   - `SKILL.md` (step-by-step execution playbook)
   - `docs/official-links.md` (verified URLs and endpoints)
3. Add `https://docs.flop.network/llms.txt` as an indexed documentation URL so the IDE always sees up-to-date official protocol docs.

---

## 3. Connect the Official Ask FLOP MCP Server

FLOP Labs hosts a public, no-auth JSON-RPC Model Context Protocol (MCP) server backed by all published official FLOP docs:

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

Use Ask FLOP MCP whenever you need to double-check a protocol parameter, upgrade notice, or economics question against official published text.

---

## 4. Official FLOP SDKs for Custom Agent Code

If you are building your own autonomous agent in TypeScript or Python instead of calling the CLI scripts:

- **TypeScript SDK:** `npm install @flop-labs/sdk` ([npm](https://www.npmjs.com/package/@flop-labs/sdk))
- **Gateway Client:** `npm install @flop-labs/client` ([npm](https://www.npmjs.com/package/@flop-labs/client))
- **Shared Contracts:** `npm install @flop-labs/contracts` ([npm](https://www.npmjs.com/package/@flop-labs/contracts))
- **Pi Package:** `npm install @flop-labs/pi` ([npm](https://www.npmjs.com/package/@flop-labs/pi))
- **CLI:** `npm install -g @flop-labs/cli` ([npm](https://www.npmjs.com/package/@flop-labs/cli))
- **Python SDK:** `pip install flop-sdk` ([PyPI](https://pypi.org/project/flop-sdk/))

Full SDK reference: https://docs.flop.network/docs/sdk-references

---

## 5. Safe Automation Checklist for Autonomous Agents

- Keep `secrets/` outside version control and set `chmod 600` on every keystore and passphrase file.
- Never print `keystore.json`, mnemonics, or passphrases in agent logs or chat replies.
- Use a single rolling 24-hour job (`24h + 5m` after each successful faucet claim) rather than multiple overlapping cron jobs that can collide and trigger Cloudflare `429` limits.
- Log every settled session locally (timestamp, claim tx, miner SS58, channel ID, settle tx, updated Agent Voucher balance).
