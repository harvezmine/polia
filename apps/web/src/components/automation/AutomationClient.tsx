"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { LiveTrends } from "@/lib/live-types";
import { useDemo } from "@/lib/demo/store";
import { can } from "@/lib/session";
import { WORKFLOWS, type Workflow } from "@/lib/mock/ops";
import { runHealthy } from "@/lib/radar-status";
import { fmtDateTime, fmtWhen } from "@/lib/time";
import { Icon, PlatformIcon } from "../Icon";
import { Modal, LockHint } from "../ui";

const ST: Record<Workflow["status"], [string, string]> = { healthy: ["green", "Sehat"], warning: ["amber", "Perlu dicek"], failing: ["red", "Gagal"], paused: ["gray", "Dijeda"] };

function Flow({ wf }: { wf: Workflow }) {
  return (
    <div className="flow">
      {wf.nodes.map((n, i) => (
        <div key={n.name} className="row" style={{ gap: 0 }}>
          <div className={`fnode ${n.kind === "trigger" ? "trigger" : n.kind === "out" ? "out" : ""}`}>
            <b>{n.kind === "ai" && <span className="ai" style={{ marginRight: 4 }}>✦ AI</span>}{n.name}</b>
            <span>{n.kind === "trigger" ? "Pemicu" : n.kind === "out" ? "Keluaran" : n.kind === "ai" ? "Langkah AI" : "Langkah"}</span>
          </div>
          {i < wf.nodes.length - 1 && <div className="farrow" />}
        </div>
      ))}
    </div>
  );
}

export function AutomationClient({ live }: { live: LiveTrends }) {
  const s = useDemo();
  const router = useRouter();
  const [editor, setEditor] = useState(false);
  const [running, setRunning] = useState(false);

  const runRadar = async () => {
    setRunning(true);
    try {
      const r = await fetch("/api/radar/run", { method: "POST" });
      const j = (await r.json().catch(() => ({}))) as { message?: string };
      s.toast(j.message ?? (r.ok ? "Radar dijalankan" : "Radar gagal dijalankan"), r.ok ? "ok" : "err");
      if (r.ok) setTimeout(() => router.refresh(), 45000);
    } catch { s.toast("Tidak bisa menghubungi server", "err"); } finally { setRunning(false); }
  };

  const radarRuns = live.runs.map((r) => ({
    at: r.startedAt, ok: r.status !== "failed", ms: r.finishedAt ? Date.parse(r.finishedAt) - Date.parse(r.startedAt) : 0,
    note: `${r.itemCount} sinyal · ${r.sources.map((x) => `${x.label ?? x.key}: ${x.ok ? x.count : (x.note ?? "gagal")}`).join(" · ")} · ${r.trigger === "manual" ? "manual" : "terjadwal"}`,
  }));
  const wfs = WORKFLOWS.map((w) => (w.id === "trend-radar"
    ? { ...w, runs: radarRuns, status: (!live.configured || !live.lastRun ? "paused" : runHealthy(live) ? "healthy" : "warning") as Workflow["status"] }
    : w));

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Automation</h1><p>Pipeline yang berjalan di belakang Polia: n8n untuk riset tren & ingest, worker Polia untuk publish, digest, dan pengingat.</p></div>
        <div className="tools">
          <button className="btn" onClick={() => setEditor(true)}><PlatformIcon platform="n8n" />Editor n8n</button>
          {can.runRadar(s.user.role) ? <button className="btn primary" onClick={runRadar} disabled={running}><Icon name="refresh" />{running ? "Menjalankan…" : "Jalankan Trend Radar"}</button> : <LockHint text="Hanya Admin yang bisa menjalankan radar" />}
        </div>
      </div>

      <div className="card pad">
        <div className="eyebrow">Arsitektur singkat</div>
        <div className="flow mt8">
          {[["Sumber publik", "Google News, YouTube, …", ""], ["n8n (internal)", "Trend Radar · Ingest", "trigger"], ["API internal", "kunci x-polia-key", ""], ["Polia Core + Postgres", "tren, produk, draf, audit", ""], ["Dashboard & chat", "web · WhatsApp · Telegram", "out"]].map(([t, d, k], i, a) => (
            <div key={t} className="row" style={{ gap: 0 }}>
              <div className={`fnode ${k}`}><b>{t}</b><span>{d}</span></div>
              {i < a.length - 1 && <div className="farrow" />}
            </div>
          ))}
        </div>
        <p className="faint small mt8">n8n tidak terbuka ke internet dan tidak memegang token sosmed klien. Posting ke sosmed hanya dilakukan worker Polia Core setelah approval.</p>
      </div>

      <div className="col gap16">
        {wfs.map((w) => {
          const [tone, label] = ST[w.status];
          return (
            <div key={w.id} className="card">
              <div className="card-h" style={{ alignItems: "flex-start" }}>
                {w.engine === "n8n" ? <PlatformIcon platform="n8n" size={34} /> : <div className="conn-ic" style={{ background: "var(--accent-soft)", color: "var(--accent)", width: 34, height: 34 }}><Icon name="bolt" size={18} /></div>}
                <div className="grow">
                  <div className="row" style={{ gap: 8 }}>
                    <h3 style={{ fontSize: 15 }}>{w.name}</h3>
                    <span className="badge gray">{w.engine === "n8n" ? "n8n" : "Worker Polia"}</span>
                    {w.live ? <span className="tag-live">LIVE</span> : <span className="tag-mock">CONTOH</span>}
                  </div>
                  <div className="muted small mt4">{w.desc}</div>
                  <div className="faint tiny mt4"><Icon name="clock" size={11} /> {w.trigger}</div>
                </div>
                <span className={`badge ${tone}`}><span className="dot" />{w.status === "paused" && w.live ? (live.configured ? "Belum pernah jalan" : "Mode contoh") : label}</span>
              </div>
              <div className="card-b">
                <Flow wf={w} />
                <div className="sec" style={{ marginTop: 6 }}>
                  <h4>Run terakhir</h4>
                  {w.runs.length === 0 ? (
                    <div className="faint small">{w.live ? (live.configured ? "Belum ada run. Jalankan radar atau tunggu jadwal 06:00 WIB." : "Database/n8n belum aktif di lingkungan ini, jadi dashboard memakai data contoh.") : "Belum ada run."}</div>
                  ) : (
                    <div className="tl">
                      {w.runs.slice(0, 5).map((r, i) => (
                        <div key={i} className={`tl-i ${r.ok ? "ok" : "fail"}`}>
                          <div className="row" style={{ gap: 8 }}><span className="t">{r.ok ? "Berhasil" : "Ada kegagalan"}</span><span className="s">{fmtWhen(r.at)} · {(r.ms / 1000).toFixed(1).replace(".", ",")} dtk</span></div>
                          <div className="muted small mt4">{r.note}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={editor} onClose={() => setEditor(false)} title="Editor n8n (internal)" footer={<button className="btn" onClick={() => setEditor(false)}>Tutup</button>}>
        <div className="col gap12">
          <p className="muted">n8n sengaja tidak dibuka ke internet. Untuk melihat atau mengubah workflow, buka lewat SSH tunnel dari laptop tim:</p>
          <div className="mono" style={{ background: "var(--surface2)", border: "1px solid var(--line)", borderRadius: 10, padding: 12 }}>ssh -L 5678:127.0.0.1:5678 user@server-polia<br />→ buka http://localhost:5678</div>
          <p className="faint small">Workflow “Polia · Trend Radar” ada di repo (<span className="mono">infra/n8n/workflows/trend-radar.json</span>) dan dipasang otomatis oleh <span className="mono">scripts/setup-n8n.sh</span>.</p>
          {live.lastRun && <p className="faint small">Run terakhir yang tercatat: {fmtDateTime(live.lastRun.startedAt)} ({live.lastRun.itemCount} sinyal).</p>}
        </div>
      </Modal>
    </div>
  );
}
