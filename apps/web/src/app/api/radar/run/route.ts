/**
 * Tombol "Jalankan radar" di dashboard: memanggil webhook internal n8n.
 * Hanya Admin demo, dan paling sering sekali per 10 menit.
 */
import { cookies } from "next/headers";
import { lastRunStartedAt } from "@/lib/db";
import { SESSION_COOKIE, can, findUser } from "@/lib/session";

const COOLDOWN_MS = 10 * 60 * 1000;

// Hasil radar baru tercatat di DB ±1 menit setelah dipicu; catatan di memori ini mencegah klik ganda di sela itu.
const memo = globalThis as unknown as { __poliaRadarTriggeredAt?: number };

export async function POST() {
  const user = findUser((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user || !can.runRadar(user.role)) {
    return Response.json({ ok: false, message: "Hanya Admin yang bisa menjalankan radar" }, { status: 403 });
  }

  const key = process.env.POLIA_INTERNAL_KEY;
  if (!key) {
    return Response.json({ ok: false, message: "Radar belum dikonfigurasi (POLIA_INTERNAL_KEY kosong)" }, { status: 503 });
  }

  try {
    const lastDb = (await lastRunStartedAt())?.getTime() ?? 0;
    const last = Math.max(lastDb, memo.__poliaRadarTriggeredAt ?? 0);
    if (last) {
      const waitMs = last + COOLDOWN_MS - Date.now();
      if (waitMs > 0) {
        const minutes = Math.max(1, Math.ceil(waitMs / 60000));
        return Response.json(
          { ok: false, message: `Radar baru saja jalan. Coba lagi dalam ${minutes} menit.` },
          { status: 429 },
        );
      }
    }
  } catch (err) {
    console.error("[polia] gagal membaca riwayat radar:", (err as Error).message);
    return Response.json({ ok: false, message: "Database radar belum siap. Coba lagi sebentar lagi." }, { status: 503 });
  }

  const url = process.env.N8N_WEBHOOK_URL || "http://n8n:5678/webhook/polia-trend-radar";
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-polia-key": key },
      body: JSON.stringify({ trigger: "manual" }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) {
      const hint = res.status === 404 ? " Workflow radar belum aktif di n8n (jalankan scripts/setup-n8n.sh)." : "";
      return Response.json({ ok: false, message: `n8n menolak permintaan (HTTP ${res.status}).${hint}` }, { status: 502 });
    }
    memo.__poliaRadarTriggeredAt = Date.now();
    return Response.json({ ok: true, message: "Radar dijalankan. Hasil muncul dalam ±1 menit." });
  } catch (err) {
    console.error("[polia] gagal memanggil n8n:", (err as Error).message);
    return Response.json({ ok: false, message: "n8n tidak bisa dihubungi. Cek container n8n." }, { status: 502 });
  }
}
