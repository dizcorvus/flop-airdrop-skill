#!/usr/bin/env node
// FLOP Testnet Agent Faucet Claimer (POST /v1/testnet/agent-claims)
//
// Critical protocol rules:
//   1. Message format: `flop-faucet-agent/v1|<genesis>|<ss58>|<nonce>` (150 bytes), sr25519 signed.
//   2. `nonce` MUST be sent as a JSON string. A JSON number returns 401 claim_signature_invalid.
//   3. Do not rapid-retry 503 responses; Cloudflare enforces a 3,600s 429 cooldown on tight loops.
//
// Usage:
//   FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_faucet_claim.mjs [nonce]
//
// Expects chmod 600 files inside FLOP_WALLET_DIR:
//   mnemonic.txt  (12- or 24-word mnemonic, never logged)
//   address.txt   (SS58 prefix-42 address matching the mnemonic)

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function loadPkg(name) {
  try { return require(name); } catch {}
  const npxRoot = path.join(process.env.HOME || process.env.USERPROFILE || '', '.npm', '_npx');
  if (fs.existsSync(npxRoot)) {
    for (const entry of fs.readdirSync(npxRoot)) {
      const candidate = path.join(npxRoot, entry, 'node_modules', name);
      if (fs.existsSync(candidate)) return require(candidate);
    }
  }
  throw new Error(
    `Cannot locate ${name}. Run \`npx --yes --package @flop-labs/cli@0.10.5 flop --version\` once or install @polkadot/keyring @polkadot/util-crypto.`
  );
}

const { Keyring } = loadPkg('@polkadot/keyring');
const { cryptoWaitReady } = loadPkg('@polkadot/util-crypto');

const GENESIS = '0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800';
const FAUCET_URL = process.env.FLOP_FAUCET_URL || 'https://faucet.flop.network/v1/testnet/agent-claims';
const WALLET_DIR = path.resolve(process.env.FLOP_WALLET_DIR || './secrets/flop-testnet-wallet');

(async () => {
  const mnemonicPath = path.join(WALLET_DIR, 'mnemonic.txt');
  const addressPath = path.join(WALLET_DIR, 'address.txt');
  if (!fs.existsSync(mnemonicPath) || !fs.existsSync(addressPath)) {
    console.error(`Missing wallet files in ${WALLET_DIR} (need mnemonic.txt and address.txt with chmod 600).`);
    process.exit(1);
  }

  await cryptoWaitReady();
  const mnemonic = fs.readFileSync(mnemonicPath, 'utf8').trim();
  const address = fs.readFileSync(addressPath, 'utf8').trim();

  const pair = new Keyring({ type: 'sr25519', ss58Format: 42 }).addFromMnemonic(mnemonic);
  if (pair.address !== address) {
    throw new Error('Mnemonic in mnemonic.txt does not derive the address in address.txt');
  }

  const nonce = String(process.argv[2] || Date.now());
  const message = `flop-faucet-agent/v1|${GENESIS}|${address}|${nonce}`;
  const signature = '0x' + Buffer.from(pair.sign(message)).toString('hex');

  const res = await fetch(FAUCET_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ address, nonce, signature }),
  });

  const retryAfter = res.headers.get('retry-after');
  const bodyText = (await res.text()).slice(0, 500);
  console.log(JSON.stringify({
    httpStatus: res.status,
    address,
    nonce,
    messageBytes: Buffer.byteLength(message),
    retryAfter: retryAfter || null,
    body: bodyText,
  }, null, 2));

  if (!res.ok) process.exit(2);
})().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
