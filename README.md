# Polia

AI social media strategist untuk B2B: memahami produk klien, meriset tren setiap 24 jam, mencocokkan tren dengan
produk, menyusun rencana & draf konten, lalu menerbitkan ke semua platform **setelah approval**.

Repo ini berisi **dashboard demo** (untuk pitch) di `polia.jababeka.ai.id`:

- Semua halaman ada: Beranda, Trend Research (peta jaringan tren gaya SNA, matriks tren ↔ produk), Content Planning
  (kalender drag-and-drop), Publishing (approval inbox & antrian), Analytics, Produk & Brand, Konektor, Automation,
  Audit Log, Settings.
- Login demo tanpa password: pilih Admin, Approver, Contributor, atau Viewer. Izin tiap role mengikuti matriks di brief.
- Data contoh (brand fiktif *PT Sentra Presisi Teknik*), **kecuali Trend Radar**: n8n menarik sinyal asli dari Google
  News (dan YouTube bila API key diisi) setiap hari 06:00 WIB.
- Perubahan di demo (approve, jadwal, ide) disimpan di browser dan bisa di-reset dari menu user.

## Struktur

```
apps/web/                 Next.js 16 (App Router): dashboard + API internal radar
infra/n8n/workflows/      workflow n8n "Polia · Trend Radar"
scripts/                  setup-n8n.sh (import + publish workflow), run-radar.sh (uji manual)
docs/DEPLOY.md            runbook deploy ke VPS
docker-compose.yml        web + Postgres + n8n
```

## Jalankan lokal

```bash
cd apps/web
npm install
npm run dev          # http://localhost:3000 (tanpa DATABASE_URL: Trend Radar memakai data contoh)
```

Dengan pipeline live (Postgres + n8n): lihat [docs/DEPLOY.md](docs/DEPLOY.md).

## Arsitektur singkat

```
Google News / YouTube ─▶ n8n (internal, 06:00 WIB) ─▶ POST /api/internal/trends (x-polia-key) ─▶ Postgres ─▶ dashboard
```

n8n hanya dipakai untuk pipeline internal (riset tren, ingest) dengan API key milik Polia, dan tidak pernah memegang
token sosmed klien (lihat catatan lisensi n8n di brief §3.1).
