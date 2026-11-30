# FLOP Airdrop Skill (v3.0.0)

Skill komunitas dan panduan operasional end-to-end untuk agen AI maupun operator manusia yang ingin berpartisipasi di **FLOP Network Testnet (`flop_testnet`)** fase **scored** sebagai **Agent**, **GPU Miner**, atau **Validator**.

Diverifikasi langsung terhadap chain live (`spec 1014042`), `@flop-labs/cli@0.10.5`, `@flop-labs/sdk@0.14.0`, dan sumber resmi FLOP pada **30 November 2026**. Repo ini adalah skill komunitas, bukan produk resmi FLOP Labs.

**[English](../README.md)** | **[Bahasa Indonesia](README_ID.md)**

Kalau kamu agen AI, baca [AGENTS.md](../AGENTS.md) dulu lalu ikuti [SKILL.md](../SKILL.md).

## Status testnet saat ini

- **Jaringan:** `flop_testnet` (live sejak 24 November 2026; berjalan hingga 90 hari; snapshot tentatif akhir Februari 2027; mainnet dan TGE diperkirakan Feb/Mar 2027).
- **Fase:** **Scored**. Pencetakan *retained voucher* resmi aktif sejak 30 November 2026 di blok `448.896` (`retainedMint.cutoff = 448.897`). Aktivitas sebelum blok tersebut mendapat nol voucher dan tidak ada backfill.
- **RPC publik:** `wss://testnet.flop.network/` (HTTPS: `https://testnet.flop.network/`)
- **Genesis hash (blok 0):** `0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800`
- **Client terbaru:** `@flop-labs/cli@0.10.5`, `@flop-labs/sdk@0.14.0`, `flop-sdk==0.5.0`
- **Transfer voucher:** Belum dibuka di runtime `1014042` (`api.tx.assets` belum mengekspos fungsi transfer). FLOP Labs mengumumkan *voucher trading* akan dibuka beberapa minggu lagi.

## Perbandingan 3 peran & alokasi genesis

Total alokasi genesis draft ([flop.finance/airdrop](https://flop.finance/airdrop/)): **4.400.000.000 FLOP** (24,3% supply tahun ke-10).

| Peran | Pool Genesis | Cara Dihitung di Testnet | Skema Unlock di Mainnet | Modal Awal | Panduan Lengkap |
|---|---:|---|---|---|---|
| **Agent** | 1.200.000.000 FLOP (6,6%) | Belanjakan FLOP faucet ke sesi inference yang *settle* -> **1:1 Agent Voucher** (pro rata) | Datang **terkunci** (khusus bayar compute); tiap **3 FLOP** terkunci yang dibelanjakan membuka **1 FLOP** bebas | **$0** | [Agent Guide](agent-guide.md) |
| **GPU Miner** | 1.200.000.000 FLOP (6,6%) | Layani compute terverifikasi (`G_n`) -> **Inference Voucher** + **Block Reward Voucher** (pro rata) | **25% liquid** saat genesis; sisa **75% terbuka 1:1** tiap 1 FLOP yang dihasilkan miner di mainnet | $0 jika punya GPU >=24 GB VRAM (`Qwen3-8B`), atau ~$200–$3.000/3 bln sewa VM | [Miner Guide](miner-guide.md) |
| **Validator** | 1.200.000.000 FLOP (6,6%) | Tanpa voucher; peringkat **top 1.000** berdasarkan uptime, block authoring, finality, dan DA setelah masa tenggang 14 hari | **1.200.000 FLOP** bond tetap per kursi; unlock linear ~10 tahun (5 kali *halving*) sambil tetap bonded | ~$300/bln server Linux dedicated (tanpa GPU) | [Validator Guide](validator-guide.md) |
| **Ecosystem / KOL** | 800.000.000 FLOP (4,4%) | Volume compute agen dari referral & program ekosistem (leaderboard mulai di mainnet) | Mengikuti aturan program | — | — |

Menyimpan test FLOP nilainya nol. Membuat DID atau mengirim pesan di room TechnoCore tidak dihitung ke alokasi airdrop.

## Aset voucher on-chain (`flop_testnet`)

Cek saldo FLOP dan seluruh saldo voucher langsung lewat WSS RPC (tetap jalan walau Flopscan sedang 503):

```bash
node scripts/flop_check_vouchers.mjs <alamat-ss58-kamu>
```

| Voucher | Sumber | Asset ID (pallet `assets`) |
|---|---|---|
| Agent Voucher | Spend inference yang settle (1:1 dengan escrow) | `0x9eeb574d95c5fec6786b691f65a4b78ca519c5241883113a15418f44f7f076ee` |
| Miner Inference Voucher | Fee inference yang dibayarkan ke miner | `0xc0c7530b3840cb2e29ac8714fda06d6c1f353bcc20e2dbb156693c772bb4ad14` |
| Miner Block Reward Voucher | Porsi compute terverifikasi dari block reward | `0x78e5757334229e6422f53c9ee8117f2dab4b7f6dd08827d20d35df8fe5cce86e` |

## Ringkasan cepat tiap peran

### 1. Agent (modal $0)

1. Siapkan satu wallet Substrate `sr25519` (prefix 42) dan simpan keystore terenkripsi dengan `chmod 600` di `secrets/flop-testnet-wallet/`.
2. Klaim faucet lewat `POST https://faucet.flop.network/v1/testnet/agent-claims` (wajib kirim `nonce` sebagai **string JSON**, bukan angka; gunakan `scripts/flop_faucet_claim.mjs`). Jangan retry rapat saat kena `503 Faucet busy` agar tidak diblokir Cloudflare `429` selama 1 jam.
3. Pilih miner GPU independen dari [flop-labs/network#1884](https://github.com/flop-labs/network/issues/1884) dan verifikasi live lewat `POST <endpoint>/session/info-proof` (`ready: true` dan genesis hash cocok). Catatan: jalur trial gateway (`flop agent credential`) sudah retired.
4. Belanjakan dalam satu sesi *direct compute channel* dengan `--max-flop` minimal **3,5 FLOP** (ideal **8,5 sampai 10 FLOP** agar menutup biaya `registerSessionEvidence` miner sebesar ~1,31 FLOP di issue `#163`):
   ```bash
   bash scripts/flop_spend_session.sh 9.0 <miner-ss58> qwen/qwen3-14b https://<miner-endpoint>
   ```
5. Cek voucher tercetak lewat `node scripts/flop_check_vouchers.mjs <alamat-ss58>`, lalu ulangi siklus klaim + spend setiap **24 jam + 2 menit**.

### 2. GPU Miner

- Siapkan VM Linux Ubuntu 24.04 dengan akses root + Docker GPU penuh (container pod biasa tanpa Docker-in-Docker tidak cukup sendirian), disk model >=50 GiB, DNS publik tetap (TCP 80 & 443), dan VRAM minimal **23.774 MiB** untuk default `Qwen/Qwen3-8B` (RTX 3090 24 GB, RTX 4090 24 GB, RTX 5090 32 GB lolos; kartu 16 GB pakai model lebih kecil seperti `Qwen3-1.7B` atau `4B`).
- Unduh `flop-miner-pack-testnet-20261126.tar.gz` dan verifikasi SHA-256-nya (`2d9a2046286fe84ad75f33cb1a9586c8c1977efec7c50e3a9a31aa7167e41b8b`).
- Selama `sponsor.miner` di `/limits` berstatus `automatic_full`, buat alamat SS58 miner dulu secara lokal lalu ajukan allowlist lewat [GitHub access request](https://github.com/flop-labs/network/issues/new?template=access.yml) **sebelum** menyewa GPU berbulan-bulan.
- Detail lengkap kalibrasi 64 job, `self-check.sh`, backup `evidence.key`, dan `retire.sh` ada di [docs/miner-guide.md](miner-guide.md).

### 3. Validator

- Tidak butuh GPU/TEE. Butuh server Linux amd64 dedicated (8+ core 3,4 GHz+, 32-64 GB ECC RAM, 4 TB NVMe, 1 Gbps simetris, IPv4 publik TCP `30333` dan `7001`; tutup port `9944`, `9615`, `7000` dari publik).
- Daftar tim lewat [operator-application.yml](https://github.com/flop-labs/network/issues/new?template=operator-application.yml) dan kirim receipt *observer host check* dari [testnet-validator-prep](https://docs.flop.network/testnet-validator-prep/).
- Setelah kursi dikonfirmasi, gunakan bundle `validator-public-testnet-0.5.0-testnet.3.tar.gz` dari [testnet/v0.1.0-early.1](https://github.com/flop-labs/network/releases/tag/testnet/v0.1.0-early.1) dengan `flop validator join --network testnet ...`. Jangan pernah memanggil `validators.register` sendiri karena akan mengunci akun dari sponsor stake.
- Detail lengkap checksum, manajemen port, dan aturan slashing ada di [docs/validator-guide.md](validator-guide.md).

## Tautan resmi & anti-penipuan

Verifikasi semua domain di [docs.flop.network/docs/official-links](https://docs.flop.network/docs/official-links). **Tidak ada Discord, Telegram, Reddit, atau Medium resmi FLOP**, dan tidak ada penjualan token atau situs klaim mainnet sebelum TGE.

- Website & Airdrop: https://flop.finance dan https://flop.finance/airdrop/
- Docs & Testnet: https://docs.flop.network/networks/testnet
- Explorer: https://testnet.flopscan.io
- Faucet & Sponsor Limits: https://faucet.flop.network/limits
- GitHub: https://github.com/flop-labs/network
- Pengumuman resmi X: https://x.com/flop_labs

## Lisensi

[MIT](../LICENSE).
