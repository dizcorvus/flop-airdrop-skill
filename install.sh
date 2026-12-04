#!/usr/bin/env bash
# FLOP Airdrop Skill (v3.2.0) - Linux/macOS 1-Liner Installer
# Usage: curl -fsSL https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.sh | bash

set -euo pipefail

echo "======================================================"
echo "    FLOP Testnet Participation Skill - Installer      "
echo "======================================================"
echo ""

# 1. Check Node.js (required for @flop-labs/cli@0.11.0 and testnet helper scripts)
echo "[1/4] Checking Node.js environment..."
if command -v node &>/dev/null; then
    echo "[+] Found Node: $(node --version)"
else
    echo "[!] Node.js 22+ not found. Install Node.js 22+ to run @flop-labs/cli@0.11.0 and Agent spend scripts."
fi

# 2. Check Python (optional, used by legacy TechnoCore DID toolkit and info-proof checks)
echo "[2/4] Checking Python environment..."
if command -v python3 &>/dev/null; then
    PYTHON_CMD="python3"
elif command -v python &>/dev/null; then
    PYTHON_CMD="python"
else
    PYTHON_CMD=""
fi

if [ -n "$PYTHON_CMD" ]; then
    echo "[+] Found Python: $($PYTHON_CMD --version)"
    if ! $PYTHON_CMD -c "import cryptography" &>/dev/null; then
        echo "[*] Optional: install 'cryptography' if you plan to use scripts/agent_toolkit.py"
    fi
else
    echo "[!] Python 3 not found (optional for scripts/flop_spend_session.sh info-proof check)."
fi

# 3. Download & install skill
echo "[3/4] Installing skill to AI agent environments..."
REPO_URL="https://github.com/dizcorvus/flop-airdrop-skill.git"
TEMP_DIR=$(mktemp -d)
trap 'rm -rf "$TEMP_DIR"' EXIT

if command -v git &>/dev/null; then
    git clone --depth 1 "$REPO_URL" "$TEMP_DIR" &>/dev/null
else
    curl -fsSL "https://github.com/dizcorvus/flop-airdrop-skill/archive/refs/heads/main.tar.gz" | tar -xz -C "$TEMP_DIR" --strip-components=1
fi
rm -rf "$TEMP_DIR/.git"

GLOBAL_GEMINI="$HOME/.gemini/config/skills/flop-airdrop-skill"
mkdir -p "$GLOBAL_GEMINI"
cp -r "$TEMP_DIR/"* "$GLOBAL_GEMINI/"
echo "[+] Installed to Global Antigravity / Gemini: $GLOBAL_GEMINI"

LOCAL_CLAUDE="./.claude/skills/flop-airdrop-skill"
LOCAL_AGENTS="./.agents/skills/flop-airdrop-skill"
mkdir -p "$LOCAL_CLAUDE" "$LOCAL_AGENTS"
cp -r "$TEMP_DIR/"* "$LOCAL_CLAUDE/"
cp -r "$TEMP_DIR/"* "$LOCAL_AGENTS/"
echo "[+] Installed to Local Claude Code: $LOCAL_CLAUDE"
echo "[+] Installed to Local Workspace Agents: $LOCAL_AGENTS"

# 4. Completion
echo ""
echo "[4/4] Installation Complete!"
echo "======================================================"
echo "Open your AI agent chat and try:"
echo '  "Help me join FLOP Testnet as an Agent and mint my first Agent Voucher"'
echo '  "Walk me through FLOP Testnet GPU miner setup and allowlist approval"'
echo '  "Guide me through joining FLOP Testnet as a validator"'
echo "======================================================"
