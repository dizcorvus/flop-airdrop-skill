#!/usr/bin/env bash
# Verify an independent FLOP Testnet miner via /session/info-proof and spend FLOP
# in a cooperative direct compute-channel session using @flop-labs/cli@0.11.0 (runtime 1014047).
#
# Usage:
#   FLOP_WALLET_DIR=./secrets/flop-testnet-wallet \
#   bash scripts/flop_spend_session.sh <amount_flop> <miner_ss58> <model_slug> <endpoint_url> [prompt]
#
# Optional env vars:
#   FLOP_VIA=force|offer                (default: force)
#   FLOP_INDEXER_URL=https://...        (default when FLOP_VIA=offer: https://mailbox.testnet.flop.network)
#   FLOP_CLI_VERSION=0.11.0             (override @flop-labs/cli pin)
#   FLOP_MAX_DURATION=1200              (session duration in seconds)
#
# Example:
#   bash scripts/flop_spend_session.sh 9.0 5GHMyj... qwen/qwen3-14b https://miner.example.com
#
# Never prints passwords, mnemonics, or private keys.
set -euo pipefail

AMOUNT="${1:?Usage: flop_spend_session.sh <amount_flop> <miner_ss58> <model_slug> <endpoint_url> [prompt]}"
MINER="${2:?Missing miner SS58 address}"
MODEL="${3:?Missing model slug (e.g. qwen/qwen3-14b)}"
ENDPOINT="${4:?Missing miner HTTPS endpoint URL}"
PROMPT="${5:-Reply with one word: pong}"

WALLET_DIR="${FLOP_WALLET_DIR:-./secrets/flop-testnet-wallet}"
KS="$WALLET_DIR/keystore.json"
PASS_FILE="$WALLET_DIR/keystore.pass"
EXPECTED_GENESIS="918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800"
CLI_VERSION="${FLOP_CLI_VERSION:-0.11.0}"
VIA="${FLOP_VIA:-force}"
MAX_DURATION="${FLOP_MAX_DURATION:-1200}"

if [[ ! -f "$KS" || ! -f "$PASS_FILE" ]]; then
  echo "ERROR: Missing keystore.json or keystore.pass in $WALLET_DIR" >&2
  exit 1
fi

# Step 1: Verify miner readiness and flop_testnet genesis hash before locking escrow
python3 - "$ENDPOINT" "$EXPECTED_GENESIS" "$MODEL" <<'PY'
import json, secrets, subprocess, sys

endpoint, expected_genesis, expected_model = sys.argv[1].rstrip('/'), sys.argv[2], sys.argv[3]
challenge = secrets.token_hex(32)
proc = subprocess.run(
    [
        "curl", "-fsS", "-m", "10", "-X", "POST", f"{endpoint}/session/info-proof",
        "-H", "Content-Type: application/json",
        "-d", json.dumps({"challenge": challenge}),
    ],
    capture_output=True, text=True
)
if proc.returncode != 0:
    sys.stderr.write(f"ERROR: info-proof probe failed for {endpoint}: {proc.stderr.strip()}\n")
    sys.exit(2)

data = json.loads(proc.stdout)
if data.get("ready") is not True:
    sys.stderr.write(f"ERROR: miner at {endpoint} reported ready={data.get('ready')}\n")
    sys.exit(2)
if str(data.get("genesis_hash", "")).removeprefix("0x") != expected_genesis:
    sys.stderr.write(f"ERROR: genesis mismatch at {endpoint}: {data.get('genesis_hash')}\n")
    sys.exit(2)

served_slug = (data.get("model_identity") or {}).get("requested_slug")
if served_slug and served_slug.lower() != expected_model.lower():
    sys.stderr.write(f"ERROR: model mismatch at {endpoint}: serves {served_slug}, requested {expected_model}\n")
    sys.exit(2)
PY

# Step 2: Execute direct compute-channel session via @flop-labs/cli@0.11.0
EXTRA_ARGS=()
if [[ "$VIA" == "offer" ]]; then
  export FLOP_INDEXER_URL="${FLOP_INDEXER_URL:-https://mailbox.testnet.flop.network}"
else
  EXTRA_ARGS+=(--max-duration "$MAX_DURATION")
fi

FLOP_KEY_PASSWORD="$(cat "$PASS_FILE")" \
npx --yes --package "@flop-labs/cli@${CLI_VERSION}" flop \
  --network testnet \
  --keystore "$KS" \
  --password-env FLOP_KEY_PASSWORD \
  session run \
  --miner "$MINER" \
  --model "$MODEL" \
  --prompt "$PROMPT" \
  --max-flop "$AMOUNT" \
  --max-tokens 32 \
  --via "$VIA" \
  "${EXTRA_ARGS[@]}" \
  --endpoint "$ENDPOINT" \
  --json
