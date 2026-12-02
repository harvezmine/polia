# Deploy Polia demo ke VPS (polia.jababeka.ai.id)

Runbook untuk memasang dashboard demo Polia di VPS dengan Docker. Isinya tiga container:

```
internet ──HTTPS──▶ reverse proxy (Nginx Proxy Manager / Caddy) ──▶ web :3000 (Next.js, dashboard)
                                                                     │  ▲
                                                     POST webhook ───┘  │ POST /api/internal/trends
                                                                     ▼  │
                                                              n8n :5678 (internal, Trend Radar 06:00 WIB)
                                                                     │
                                                       Google News RSS, YouTube Data API (opsional)
web ──▶ db (Postgres 16): tabel trend_runs, trend_items
```

- **web**: dashboard. Semua halaman memakai data contoh, kecuali Trend Radar yang membaca hasil n8n dari Postgres.
- **n8n**: hanya internal. Port 5678 cuma terbuka di `127.0.0.1` server, tidak pernah ke internet, dan tidak memegang
  token sosmed klien (sesuai brief §3.1).
- **db**: Postgres untuk hasil radar.

## 1. Prasyarat

| | |
|---|---|
| Server | Ubuntu 22.04/24.04, akses root/sudo |
| RAM | Minimal 2 GB. Build image Next.js butuh ±1,5 GB sesaat, n8n ±300–400 MB. Tambahkan swap 2 GB kalau RAM pas-pasan |
| Disk | ±5 GB kosong (image + data) |
| Software | `docker` dan plugin `docker compose` v2, `git`, `openssl` |
| DNS | Akses ke pengelola DNS `jababeka.ai.id` |

Cek cepat: `docker version && docker compose version && free -h && df -h /`.

Swap (kalau perlu):

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 2. DNS

Buat record **A** `polia.jababeka.ai.id` → IP publik server (atau IP publik reverse proxy, kalau proxy ada di mesin
lain). Kalau DNS di Cloudflare, mulai dengan *DNS only* (awan abu-abu) supaya sertifikat Let's Encrypt bisa dibuat;
setelah HTTPS jalan boleh diubah ke *Proxied*.

Cek: `dig +short polia.jababeka.ai.id` harus mengembalikan IP tadi.

## 3. Pasang aplikasi

```bash
git clone https://github.com/harvezmine/polia.git /opt/polia
cd /opt/polia
cp .env.example .env
```

Isi `.env` (jangan pernah di-commit):

```bash
sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 24)/" .env
sed -i "s/^POLIA_INTERNAL_KEY=.*/POLIA_INTERNAL_KEY=$(openssl rand -hex 32)/" .env
sed -i "s/^N8N_ENCRYPTION_KEY=.*/N8N_ENCRYPTION_KEY=$(openssl rand -hex 32)/" .env
chmod 600 .env
```

Lalu sesuaikan:

- `WEB_BIND` / `WEB_PORT`
  - Reverse proxy di **mesin lain** (seperti Nginx Proxy Manager di jaringan server Sekretaris AI): biarkan
    `WEB_BIND=0.0.0.0`, dan pastikan port `WEB_PORT` hanya bisa dijangkau dari proxy (firewall/LAN).
  - Reverse proxy di **mesin yang sama**: `WEB_BIND=127.0.0.1`.
  - Kalau port 3000 sudah dipakai aplikasi lain, ganti `WEB_PORT` (mis. `3100`).
- `YOUTUBE_API_KEY` (opsional): tanpa ini radar hanya menarik Google News, dan dashboard menandai YouTube "belum
  dikonfigurasi".

Jalankan:

```bash
docker compose up -d --build        # build pertama ±3–6 menit
docker compose ps                    # db (healthy), web, n8n harus "running"
./scripts/setup-n8n.sh               # impor + aktifkan workflow "Polia · Trend Radar", lalu restart n8n
./scripts/run-radar.sh               # uji: picu radar sekarang dan tampilkan hasilnya dari database
```

`run-radar.sh` yang sehat menampilkan satu baris di `trend_runs` (status `ok`, atau `partial` kalau YouTube belum
diisi) dan ±8 item per klaster di `trend_items` (energi, k3, pdm, kawasan, tenagakerja; `bts` hanya dari YouTube).

Cek web dari server: `curl -I http://127.0.0.1:${WEB_PORT:-3000}/login` harus menjawab `200`.

## 4. Reverse proxy + HTTPS

### Opsi A: Nginx Proxy Manager (pola yang sama dengan server Sekretaris AI)

*Hosts → Proxy Hosts → Add Proxy Host*:

| Field | Isi |
|---|---|
| Domain Names | `polia.jababeka.ai.id` |
| Scheme / Forward Hostname / Port | `http` / IP server Polia (IP LAN kalau proxy di mesin lain) / `WEB_PORT` |
| Websockets Support | aktif (dipakai hot reload Next.js; aman dibiarkan aktif) |
| Block Common Exploits | aktif |
| SSL | *Request a new SSL Certificate* (Let's Encrypt), *Force SSL*, *HTTP/2* |

### Opsi B: Caddy di server yang sama

```caddyfile
polia.jababeka.ai.id {
    encode gzip
    reverse_proxy 127.0.0.1:3000
}
```

Set `WEB_BIND=127.0.0.1` di `.env`, lalu `docker compose up -d web`.

Setelah proxy jalan, buka `https://polia.jababeka.ai.id`. Halaman login demo harus tampil, dengan pilihan role tanpa
password.

## 5. Membuka editor n8n (untuk pitch atau debug)

n8n tidak punya domain publik. Buka lewat SSH tunnel dari laptop:

```bash
ssh -L 5678:127.0.0.1:5678 <user>@<ip-server>      # tambahkan -p <port> kalau SSH tidak di port 22
```

Lalu buka `http://localhost:5678`.

- **Pertama kali** n8n meminta pembuatan akun owner (email + password). Buat segera setelah deploy; ini akun admin n8n.
- Workflow **Polia · Trend Radar** ada di daftar workflow, status *Published/Active*. Tab *Executions* memperlihatkan
  setiap run (jadwal 06:00 WIB dan yang dipicu tombol "Jalankan radar").
- Mengubah workflow di editor boleh untuk eksperimen, tapi `./scripts/setup-n8n.sh` berikutnya akan menimpanya dengan
  versi di `infra/n8n/workflows/trend-radar.json`. Perubahan permanen: ekspor dari editor lalu commit file itu.

## 6. Update

```bash
cd /opt/polia
git pull
docker compose up -d --build
./scripts/setup-n8n.sh        # hanya perlu kalau infra/n8n/workflows/ berubah
```

## 7. Backup & restore

```bash
# Database Polia (hasil radar)
docker compose exec -T db pg_dump -U polia -d polia | gzip > polia-db-$(date +%F).sql.gz

# Data n8n (workflow, riwayat eksekusi, akun owner); nama volume = <nama project>_n8ndata
docker run --rm -v polia_n8ndata:/data -v "$PWD":/backup alpine tar czf /backup/polia-n8n-$(date +%F).tgz -C /data .
```

Restore database:

```bash
gunzip -c polia-db-YYYY-MM-DD.sql.gz | docker compose exec -T db psql -U polia -d polia
```

Restore data n8n harus memakai `N8N_ENCRYPTION_KEY` yang sama. Simpan salinan `.env` di tempat aman (password manager).

Jangan jalankan `docker compose down -v`: perintah itu menghapus volume database dan n8n.

## 8. Troubleshooting

| Gejala | Penyebab & langkah |
|---|---|
| Tombol "Jalankan radar": *Hanya Admin…* (403) | Login demo bukan Rina (Admin). Ganti role di pojok kanan atas |
| *Radar baru saja jalan…* (429) | Jeda 10 menit antar-run supaya Google News tidak memblokir. Tunggu |
| *n8n tidak bisa dihubungi* (502) | `docker compose ps n8n`, `docker compose logs --tail 100 n8n` |
| *Workflow radar belum aktif di n8n* (502, HTTP 404) | Jalankan `./scripts/setup-n8n.sh` |
| *Radar belum dikonfigurasi* (503) | `POLIA_INTERNAL_KEY` kosong di `.env`. Isi, lalu `docker compose up -d` |
| Dashboard tidak menampilkan data LIVE | `docker compose logs web | grep polia` (pesan "DB tidak bisa dibaca"), lalu `./scripts/run-radar.sh` |
| `setup-n8n.sh`: *Failed to find owner* | n8n belum pernah selesai start. `docker compose up -d n8n`, tunggu ±30 detik, ulangi |
| `setup-n8n.sh`: *Republishing a published workflow…* | Jalankan `docker compose exec n8n n8n unpublish:workflow --id=poliaTrendRadar01` lalu ulangi script |
| Run di n8n gagal di node *Kirim ke Polia* (401) | `POLIA_INTERNAL_KEY` web dan n8n berbeda: keduanya dibaca dari `.env` yang sama. `docker compose up -d` setelah mengubah `.env` |
| Run sukses tapi item Google News 0 | Google bisa membatasi IP server. Coba lagi beberapa jam kemudian, atau cek `docker compose exec n8n node -e "fetch('https://news.google.com/rss?hl=id&gl=ID&ceid=ID:id').then(r=>console.log(r.status))"` |
| YouTube `quota exceeded` | Kuota harian API habis (reset tengah malam waktu Pasifik). Radar tetap jalan dari Google News |
| Build `web` gagal/killed | RAM kurang. Tambah swap (bagian 1), lalu `docker compose build web` |
| Ganti domain/port | Ubah `WEB_PORT` di `.env` dan entri reverse proxy; app tidak menyimpan domain di konfigurasi |

## 9. Catatan keamanan

- Login dashboard adalah **mode demo tanpa password**. Jangan memasukkan data klien asli ke instance ini.
- `/api/internal/trends` hanya menerima permintaan dengan header `x-polia-key` = `POLIA_INTERNAL_KEY`. Proxy publik
  boleh meneruskannya karena tanpa kunci jawabannya 401.
- `YOUTUBE_API_KEY` ikut tercatat di data eksekusi n8n (URL permintaan). Data eksekusi hanya terlihat oleh akun
  n8n, dan otomatis dihapus setelah 14 hari (`EXECUTIONS_DATA_MAX_AGE`). Batasi key itu ke YouTube Data API saja
  di Google Cloud Console.
- SSH: pakai kunci, matikan login password, dan jangan buka port 5678 di firewall.

## 10. Status verifikasi (2 Des 2026)

| Bagian | Status |
|---|---|
| Kueri Google News per klaster | Diuji langsung: 26–58 item/24 jam per klaster |
| Logika node Code workflow (kueri, urai RSS/YouTube, payload) | Diuji di Node.js dengan kode yang sama persis dari JSON workflow, terhadap Google News live, lalu dikirim ke API Polia → Postgres (40 item, 8 per klaster). Parsing YouTube diuji dengan respons tiruan (sukses + kuota habis) |
| API `/api/internal/trends` dan `/api/radar/run` | Diuji: 401/400/403/429/502/200, termasuk pemicu manual → webhook → data masuk DB |
| Impor + publish workflow di n8n 2.49.9, `$env` di node Code | **Belum dijalankan di container n8n sungguhan** (disk mesin pengembang penuh saat pengujian). Nama perintah CLI (`import:workflow`, `publish:workflow`, `unpublish:workflow`) dan parameter node dicek dari paket n8n 2.49.9. Verifikasi saat deploy pertama dengan `./scripts/setup-n8n.sh` lalu `./scripts/run-radar.sh` |
| Build image `web` (Dockerfile) | **Belum dibangun** di mesin pengembang (alasan sama). Build pertama di server adalah ujinya |
