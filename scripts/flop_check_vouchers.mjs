#!/usr/bin/env node
// Query live FLOP Testnet balance, nonce, runtime specVersion, and all 3 retained voucher assets.
// Defaults to fast HTTP JSON-RPC state_getStorage (resilient against Flopscan 503 and WSS 429/timeouts).
// Pass --wss (or set FLOP_RPC_URL=wss://...) to use @polkadot/api WsProvider instead.
//
// Usage:
//   node scripts/flop_check_vouchers.mjs <ss58-address>
//   node scripts/flop_check_vouchers.mjs --wss <ss58-address>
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
    `Cannot locate ${name}. Run \`npx --yes --package @flop-labs/cli@0.11.0 flop --version\` once or install @polkadot/util-crypto @polkadot/util.`
  );
}

const EXPECTED_GENESIS = '0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800';
const VOUCHERS = [
  { role: 'Agent', assetId: '0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee' },
  { role: 'MinerInferenceFee', assetId: '0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14' },
  { role: 'MinerBlockReward', assetId: '0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e' },
];

function parseArgs(argv) {
  let useWss = false;
  let address = null;
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--wss') useWss = true;
    else if (!argv[i].startsWith('-') && !address) address = argv[i].trim();
  }
  if (!address) {
    const walletDir = path.resolve(process.env.FLOP_WALLET_DIR || './secrets/flop-testnet-wallet');
    const addrFile = path.join(walletDir, 'address.txt');
    if (fs.existsSync(addrFile)) address = fs.readFileSync(addrFile, 'utf8').trim();
  }
  if (!address) {
    console.error('Usage: node scripts/flop_check_vouchers.mjs [--wss] <ss58-address>');
    process.exit(1);
  }
  const envRpc = process.env.FLOP_RPC_URL || '';
  if (envRpc.startsWith('ws://') || envRpc.startsWith('wss://')) useWss = true;
  return { address, useWss, rpcUrl: envRpc || (useWss ? 'wss://testnet.flop.network/' : 'https://testnet.flop.network/') };
}

function readLE(u8a, offset, length) {
  let v = 0n;
  for (let i = length - 1; i >= 0; i--) v = (v << 8n) | BigInt(u8a[offset + i]);
  return v;
}

async function httpRpc(url, method, params = []) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  const j = await res.json();
  if (j.error) throw new Error(`RPC error: ${JSON.stringify(j.error)}`);
  return j.result;
}

async function queryViaHttp(address, rpcUrl) {
  const { xxhashAsU8a, blake2AsU8a, decodeAddress, cryptoWaitReady } = loadPkg('@polkadot/util-crypto');
  const { u8aToHex, hexToU8a, u8aConcat } = loadPkg('@polkadot/util');
  if (cryptoWaitReady) await cryptoWaitReady();

  const twox128 = (s) => xxhashAsU8a(s, 128);
  const blake2_128Concat = (u8a) => u8aConcat(blake2AsU8a(u8a, 128), u8a);

  const addrU8a = decodeAddress(address);
  const sysKey = u8aToHex(u8aConcat(twox128('System'), twox128('Account'), blake2_128Concat(addrU8a)));
  const assetPrefix = u8aConcat(twox128('Assets'), twox128('Account'));
  const addrHash = blake2_128Concat(addrU8a);
  const voucherKeys = VOUCHERS.map((v) => ({
    ...v,
    key: u8aToHex(u8aConcat(assetPrefix, blake2_128Concat(hexToU8a(v.assetId)), addrHash)),
  }));

  const [genesis, runtime, header, sysRaw, ...assetRaws] = await Promise.all([
    httpRpc(rpcUrl, 'chain_getBlockHash', [0]),
    httpRpc(rpcUrl, 'state_getRuntimeVersion'),
    httpRpc(rpcUrl, 'chain_getHeader'),
    httpRpc(rpcUrl, 'state_getStorage', [sysKey]),
    ...voucherKeys.map((v) => httpRpc(rpcUrl, 'state_getStorage', [v.key])),
  ]);

  if (genesis !== EXPECTED_GENESIS) {
    throw new Error(`Genesis mismatch: expected ${EXPECTED_GENESIS}, got ${genesis}`);
  }

  let nonce = 0;
  let freeRaw = 0n;
  if (sysRaw) {
    const sysBytes = hexToU8a(sysRaw);
    nonce = Number(readLE(sysBytes, 0, 4));
    freeRaw = readLE(sysBytes, 16, 16);
  }

  const vouchers = [];
  for (let i = 0; i < voucherKeys.length; i++) {
    const rawHex = assetRaws[i];
    if (!rawHex) continue;
    const bytes = hexToU8a(rawHex);
    const raw = readLE(bytes, 0, 16);
    vouchers.push({
      role: voucherKeys[i].role,
      assetId: voucherKeys[i].assetId,
      balanceRaw: raw.toString(),
      balanceFlop: Number(raw) / 1e18,
    });
  }

  return {
    network: 'flop_testnet',
    transport: 'http',
    genesis,
    specVersion: runtime.specVersion,
    block: parseInt(header.number, 16),
    address,
    nonce,
    freeRaw: freeRaw.toString(),
    freeFlop: Number(freeRaw) / 1e18,
    vouchers,
  };
}

async function queryViaWss(address, rpcUrl) {
  const { ApiPromise, WsProvider } = loadPkg('@polkadot/api');
  const provider = new WsProvider(rpcUrl);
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

    return {
      network: 'flop_testnet',
      transport: 'wss',
      genesis,
      specVersion,
      block,
      address,
      nonce,
      freeRaw: freeRaw.toString(),
      freeFlop: Number(freeRaw) / 1e18,
      vouchers,
    };
  } finally {
    await api.disconnect();
  }
}

(async () => {
  const { address, useWss, rpcUrl } = parseArgs(process.argv);
  const out = useWss ? await queryViaWss(address, rpcUrl) : await queryViaHttp(address, rpcUrl);
  console.log(JSON.stringify(out, null, 2));
})().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
