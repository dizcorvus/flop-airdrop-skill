#!/usr/bin/env node
// Query live FLOP Testnet balance, nonce, and all 3 retained voucher assets directly via WSS RPC.
// Works reliably even when testnet.flopscan.io returns HTTP 503.
//
// Usage:
//   node scripts/flop_check_vouchers.mjs <ss58-address>
//   FLOP_WALLET_DIR=./secrets/flop-testnet-wallet node scripts/flop_check_vouchers.mjs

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
    `Cannot locate ${name}. Run \`npx --yes --package @flop-labs/cli@0.10.5 flop --version\` once or install @polkadot/api.`
  );
}

const { ApiPromise, WsProvider } = loadPkg('@polkadot/api');

const RPC_URL = process.env.FLOP_RPC_URL || 'wss://testnet.flop.network/';
const EXPECTED_GENESIS = '0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800';
const VOUCHERS = [
  { role: 'Agent', assetId: '0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee' },
  { role: 'MinerInferenceFee', assetId: '0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14' },
  { role: 'MinerBlockReward', assetId: '0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e' },
];

function resolveAddress() {
  if (process.argv[2]) return process.argv[2].trim();
  const walletDir = path.resolve(process.env.FLOP_WALLET_DIR || './secrets/flop-testnet-wallet');
  const addrFile = path.join(walletDir, 'address.txt');
  if (fs.existsSync(addrFile)) return fs.readFileSync(addrFile, 'utf8').trim();
  console.error('Usage: node scripts/flop_check_vouchers.mjs <ss58-address>');
  process.exit(1);
}

(async () => {
  const address = resolveAddress();
  const provider = new WsProvider(RPC_URL);
  const api = await ApiPromise.create({ provider, noInitWarn: true });
  try {
    const genesis = (await api.rpc.chain.getBlockHash(0)).toHex();
    if (genesis !== EXPECTED_GENESIS) {
      throw new Error(`Genesis mismatch: expected ${EXPECTED_GENESIS}, got ${genesis}`);
    }
    const header = await api.rpc.chain.getHeader();
    const block = header.number.toNumber();
    const specVersion = api.runtimeVersion.specVersion.toNumber();
    const acct = await api.query.system.account(address);
    const freeRaw = BigInt(acct.data.free.toString());
    const nonce = acct.nonce.toNumber();

    const vouchers = [];
    for (const v of VOUCHERS) {
      const bal = await api.query.assets.account(v.assetId, address);
      if (bal.isSome) {
        const unwrapped = bal.unwrap();
        const raw = BigInt(unwrapped.balance.toString());
        vouchers.push({
          role: v.role,
          assetId: v.assetId,
          status: unwrapped.status.toString(),
          balanceRaw: raw.toString(),
          balanceFlop: Number(raw) / 1e18,
        });
      }
    }

    console.log(JSON.stringify({
      network: 'flop_testnet',
      genesis,
      specVersion,
      block,
      address,
      nonce,
      freeRaw: freeRaw.toString(),
      freeFlop: Number(freeRaw) / 1e18,
      vouchers,
    }, null, 2));
  } finally {
    await api.disconnect();
  }
})().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
