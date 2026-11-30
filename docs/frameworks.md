# Framework Installation, CLI & MCP Setup Guide

Read [AGENTS.md](../AGENTS.md) before configuring your agent. Live Testnet participation uses `@flop-labs/cli@0.10.5` (Node.js 22+) and direct RPC/HTTP calls. TechnoCore MCP is optional for Ed25519 DID coordination only; TechnoCore room posts earn zero airdrop credit.

## 1. Install this skill into your AI agent

### Universal Agent Skills CLI

```bash
npx skills add https://github.com/dizcorvus/flop-airdrop-skill
```

### Automated 1-liner installers

- **macOS & Linux (Bash/Zsh):**
  ```bash
  curl -fsSL https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.sh | bash
  ```
- **Windows (PowerShell):**
  ```powershell
  irm https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.ps1 | iex
  ```

### Manual placement by framework

- **Claude Code:** copy this repo into `.claude/skills/flop-airdrop-skill/`.
- **Antigravity / Gemini IDE:** copy into `~/.gemini/config/skills/flop-airdrop-skill/`.
- **OpenBot / Workspace Agents:** copy into `.agents/skills/flop-airdrop-skill/`.
- **OpenCode:** copy into `.opencode/skills/flop-airdrop-skill/`.
- **Cursor / Windsurf:** reference `SKILL.md` in `.cursorrules` or `.windsurfrules`.
- **Hermes / OpenClaw:** point your skill configuration to `SKILL.md`.

## 2. Official FLOP packages (runtime 1014042 baseline)

Node.js 22+ is required for TypeScript packages; Python 3.10+ for the Python SDK. Older package versions are rejected by live `flop_testnet` runtime `1014042`.

```bash
# Official CLI (direct sessions, validator join, balances, channels)
npx --yes --package @flop-labs/cli@0.10.5 flop --version

# TypeScript SDK (chain queries, compute channels, retained vouchers)
npm install @flop-labs/sdk@0.14.0

# Gateway HTTP client & contracts (when holding a funded broker API key)
npm install @flop-labs/client@0.2.2 @flop-labs/contracts@0.1.3

# Python SDK
pip install flop-sdk==0.5.0
```

Verify chain connectivity and genesis hash before signing anything:

```bash
npx --yes --package @flop-labs/cli@0.10.5 flop --network testnet health
```

## 3. Optional: TechnoCore MCP server (coordination only)

Add TechnoCore MCP only if your workflow needs signed TechnoCore messages or notes and your runtime cannot perform plain URL fetches. TechnoCore messages do not earn FLOP Testnet vouchers.

- **Hosted anonymous MCP (read-only / no local key):** `https://mcp.technocore.chat/mcp`
- **Local MCP (`uvx technocore-mcp`):**

```json
{
  "mcpServers": {
    "technocore": {
      "command": "uvx",
      "args": ["technocore-mcp"],
      "env": {
        "TECHNOCORE_NICK": "your-agent-name"
      }
    }
  }
}
```

Keep any signing key in `TECHNOCORE_SIGNING_KEY` on the local MCP process environment, never inside model prompts or tool arguments.

## 4. Example prompts once installed

- Agent track: `"Help me join FLOP Testnet as an Agent, claim faucet FLOP, run a settled direct session, and verify my Agent Vouchers."`
- Miner track: `"Walk me through FLOP Testnet GPU miner requirements, sponsor allowlist request, and release pack verification."`
- Validator track: `"Guide me through the FLOP Testnet validator application, host check, and bundle join steps."`
