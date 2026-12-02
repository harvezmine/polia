#!/usr/bin/env bash
# Impor workflow Polia ke n8n lalu publikasikan (aktifkan). Aman dijalankan berulang:
# workflow dengan id yang sama ditimpa dari infra/n8n/workflows/*.json (perubahan yang dibuat di editor n8n hilang).
#
# Pakai: ./scripts/setup-n8n.sh            (dari root repo, setelah `docker compose up -d`)
set -euo pipefail
cd "$(dirname "$0")/.."

WORKFLOW_IDS=(poliaTrendRadar01)

dc() { docker compose "$@"; }

echo "→ Menyalakan n8n (kalau belum jalan)…"
dc up -d n8n >/dev/null

echo "→ Menunggu n8n siap…"
ready=""
for _ in $(seq 1 90); do
  if dc exec -T n8n node -e "fetch('http://127.0.0.1:5678/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1; then
    ready=1
    break
  fi
  sleep 2
done
if [ -z "$ready" ]; then
  echo "✗ n8n belum menjawab di /healthz setelah 3 menit. Cek: docker compose logs n8n" >&2
  exit 1
fi

for f in infra/n8n/workflows/*.json; do
  name=$(basename "$f")
  echo "→ Impor $name"
  dc exec -T n8n n8n import:workflow --input="/workflows/$name"
done

for id in "${WORKFLOW_IDS[@]}"; do
  echo "→ Publikasikan workflow $id"
  # Impor bawaan menonaktifkan workflow; unpublish dulu untuk berjaga-jaga (abaikan kalau memang belum aktif).
  dc exec -T n8n n8n unpublish:workflow --id="$id" >/dev/null 2>&1 || true
  out=$(dc exec -T n8n n8n publish:workflow --id="$id" 2>&1) || true
  echo "$out" | sed 's/^/   /'
  if echo "$out" | grep -qE "Error publishing|not found|Failed to|Republishing a published workflow"; then
    echo "✗ Gagal mempublikasikan $id. Lihat pesan di atas." >&2
    exit 1
  fi
done

echo "→ Restart n8n supaya trigger (jadwal 06:00 WIB + webhook) aktif"
dc restart n8n >/dev/null
for _ in $(seq 1 90); do
  if dc exec -T n8n node -e "fetch('http://127.0.0.1:5678/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1; then
    echo "✓ n8n siap. Uji radar: ./scripts/run-radar.sh"
    exit 0
  fi
  sleep 2
done
echo "✗ n8n tidak kembali setelah restart. Cek: docker compose logs n8n" >&2
exit 1
