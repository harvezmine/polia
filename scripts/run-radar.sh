#!/usr/bin/env bash
# Memicu Trend Radar sekarang (tanpa menunggu jadwal 06:00 WIB), lalu menampilkan hasilnya dari database.
# Memanggil webhook internal n8n dari dalam container web, persis seperti tombol "Jalankan radar" di dashboard.
#
# Pakai: ./scripts/run-radar.sh
set -euo pipefail
cd "$(dirname "$0")/.."

echo "→ Memicu webhook n8n…"
docker compose exec -T web node -e "
fetch('http://n8n:5678/webhook/polia-trend-radar', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-polia-key': process.env.POLIA_INTERNAL_KEY },
  body: JSON.stringify({ trigger: 'manual' }),
}).then(async (r) => {
  console.log('   n8n menjawab HTTP ' + r.status + ': ' + (await r.text()).slice(0, 200));
  if (!r.ok) process.exit(1);
}).catch((e) => { console.error('   ✗ ' + e.message); process.exit(1); });
"

echo "→ Menunggu hasil (±40 detik)…"
sleep 40

docker compose exec -T db psql -U polia -d polia -c \
  "SELECT run_id, trigger, status, item_count, to_char(started_at AT TIME ZONE 'Asia/Jakarta','DD Mon HH24:MI') AS mulai_wib FROM trend_runs ORDER BY started_at DESC LIMIT 3" \
  -c "SELECT cluster, source, count(*) AS item FROM trend_items WHERE fetched_at > now() - interval '1 hour' GROUP BY 1,2 ORDER BY 1,2"
