#!/usr/bin/env node
// Discover live, ready FLOP Testnet independent miner HTTPS endpoints automatically.
//
// Why this script exists:
//   `docs.flop.network/operators?network=testnet` and Flopscan do not publish miner
//   HTTPS URLs yet. Independent operators publish public endpoints in GitHub Issue #1884
//   (`https://github.com/flop-labs/network/issues/1884`), and each live miner responds
//   to `POST <url>/session/info-proof` with `ready: true`, `genesis_hash`, `account_id`,
//   and `model_identity.requested_slug`.
//
// Usage:
//   node scripts/flop_find_miners.mjs
//   node scripts/flop_find_miners.mjs --model qwen/qwen3-14b --limit 5
//   node scripts/flop_find_miners.mjs --json

import crypto from 'node:crypto';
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
  return null;
}

const utilCrypto = loadPkg('@polkadot/util-crypto');

const EXPECTED_GENESIS = '918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800';
const ISSUE_API = 'https://api.github.com/repos/flop-labs/network/issues/1884/comments?per_page=100';
const FALLBACK_SEEDS = [
  'https://tn.fourb.app',
  'https://m16.138-201-203-184.sslip.io',
  'https://m2.138-201-203-184.sslip.io',
  'https://m5.138-201-203-184.sslip.io',
];

const SKIP_HOSTS = new Set([
  'github.com',
  'api.github.com',
  'raw.githubusercontent.com',
  'flopscan.io',
  'testnet.flopscan.io',
  'docs.flop.network',
  'flop.finance',
  'ask.flop.finance',
  'faucet.flop.network',
  'gateway.testnet.flop.network',
  'x.com',
  'twitter.com',
  'youtube.com',
  'www.youtube.com',
  'tiktok.com',
  'www.tiktok.com',
  'example.com',
]);

function parseArgs(argv) {
  const opts = { model: null, limit: 10, json: false, timeoutMs: 3500 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--model' && argv[i + 1]) opts.model = argv[++i].toLowerCase();
    else if (a === '--limit' && argv[i + 1]) opts.limit = Math.max(1, Number(argv[++i]) || 10);
    else if (a === '--timeout' && argv[i + 1]) opts.timeoutMs = Math.max(1000, Number(argv[++i]) || 3500);
  }
  return opts;
}

function normalizeEndpoint(rawUrl) {
  try {
    const cleaned = rawUrl.replace(/[.,;)`"'<>\]}]+$/g, '');
    const u = new URL(cleaned);
    if (u.protocol !== 'https:') return null;
    if (SKIP_HOSTS.has(u.hostname.toLowerCase())) return null;
    let p = u.pathname.replace(/\/+$/, '');
    p = p.replace(/\/session\/info-proof$/i, '').replace(/\/health$/i, '');
    return `${u.origin}${p}`;
  } catch {
    return null;
  }
}

async function fetchCandidateUrls() {
  const urls = new Set(FALLBACK_SEEDS);
  try {
    const res = await fetch(ISSUE_API, {
      headers: {
        'User-Agent': 'flop-airdrop-skill/3.1',
        Accept: 'application/vnd.github+json',
      },
      signal: AbortSignal.timeout(12000),
    });
    if (res.ok) {
      const comments = await res.json();
      for (const c of comments) {
        const body = String(c.body || '');
        const matches = body.match(/https:\/\/[a-zA-Z0-9._-]+(?::\d+)?(?:\/[a-zA-Z0-9._/-]*)?/g) || [];
        for (const m of matches) {
          const norm = normalizeEndpoint(m);
          if (norm) urls.add(norm);
        }
      }
    }
  } catch {
    // Fall back to seed endpoints if GitHub API is rate-limited or unreachable
  }
  return [...urls];
}

function accountIdToSs58(accountIdHex) {
  if (!accountIdHex || !utilCrypto) return null;
  try {
    const hex = accountIdHex.startsWith('0x') ? accountIdHex : `0x${accountIdHex}`;
    return utilCrypto.encodeAddress(hex, 42);
  } catch {
    return null;
  }
}

async function probeMiner(endpoint, timeoutMs) {
  const challenge = crypto.randomBytes(32).toString('hex');
  const start = Date.now();
  try {
    const res = await fetch(`${endpoint}/session/info-proof`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challenge }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.ready !== true) return null;
    if (String(data.genesis_hash || '').replace(/^0x/, '') !== EXPECTED_GENESIS) return null;
    const modelSlug = data.model_identity?.requested_slug || data.model_identity?.registry_model || null;
    const accountId = data.account_id || null;
    const minerSs58 = accountIdToSs58(accountId);
    if (!modelSlug || !minerSs58) return null;
    return {
      endpoint,
      minerSs58,
      modelSlug,
      registryModel: data.model_identity?.registry_model || null,
      imageVersion: data.image?.version || null,
      latencyMs: Date.now() - start,
    };
  } catch {
    return null;
  }
}

async function runPool(items, concurrency, worker) {
  const results = [];
  let idx = 0;
  async function next() {
    while (idx < items.length) {
      const cur = items[idx++];
      const out = await worker(cur);
      if (out) results.push(out);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()));
  return results;
}

(async () => {
  const opts = parseArgs(process.argv);
  if (utilCrypto?.cryptoWaitReady) await utilCrypto.cryptoWaitReady();
  if (!utilCrypto) {
    console.error(
      'Cannot locate @polkadot/util-crypto. Run `npx --yes --package @flop-labs/cli@0.10.5 flop --version` once first.'
    );
    process.exit(1);
  }

  const candidates = await fetchCandidateUrls();
  let live = await runPool(candidates, 32, (ep) => probeMiner(ep, opts.timeoutMs));

  // Deduplicate by minerSs58 (keep lowest latency endpoint)
  const byMiner = new Map();
  for (const m of live) {
    const prev = byMiner.get(m.minerSs58);
    if (!prev || m.latencyMs < prev.latencyMs) byMiner.set(m.minerSs58, m);
  }
  live = [...byMiner.values()].sort((a, b) => a.latencyMs - b.latencyMs);

  if (opts.model) {
    live = live.filter((m) => m.modelSlug.toLowerCase().includes(opts.model));
  }

  const shown = live.slice(0, opts.limit);

  if (opts.json) {
    console.log(JSON.stringify({
      network: 'flop_testnet',
      genesisHash: `0x${EXPECTED_GENESIS}`,
      scannedEndpoints: candidates.length,
      totalReadyMiners: live.length,
      miners: shown,
    }, null, 2));
    return;
  }

  console.log(`Scanned ${candidates.length} candidate endpoints from Issue #1884 -> ${live.length} live & ready on flop_testnet.\n`);
  if (shown.length === 0) {
    console.log('No matching ready miners found right now. Try again without --model or check https://github.com/flop-labs/network/issues/1884');
    process.exit(2);
  }

  for (const m of shown) {
    console.log(`- ${m.endpoint} (${m.latencyMs}ms, v${m.imageVersion || '?'})`);
    console.log(`  Miner SS58 : ${m.minerSs58}`);
    console.log(`  Model Slug : ${m.modelSlug}`);
  }

  const best = shown[0];
  console.log('\nReady-to-run 9.0 FLOP spend command (fastest ready miner):');
  console.log(
    `FLOP_WALLET_DIR=./secrets/flop-testnet-wallet bash scripts/flop_spend_session.sh 9.0 ${best.minerSs58} ${best.modelSlug} ${best.endpoint} "Reply with one word: pong"`
  );
})().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
