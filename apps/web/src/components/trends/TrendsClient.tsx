"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { LiveTrends } from "@/lib/live-types";
import { buildGraph } from "@/lib/trends/graph";
import { CLUSTERS, KEYWORDS, PLAT, SCORE, SENT_COLOR, SENT_NAME, MOCK_SOURCES } from "@/lib/mock/trends";
import { PRODUCTS, type ProductId } from "@/lib/mock/brand";
import { heuristicSentiment } from "@/lib/trends/graph";
import { sourceState } from "@/lib/radar-status";
import { useDemo } from "@/lib/demo/store";
import { can } from "@/lib/session";
import { fmtWhen } from "@/lib/time";
import { Icon } from "../Icon";
import { Kpi, Score, Empty } from "../ui";
import { DraftDrawer } from "../DraftDrawer";
import { TrendMap, type Sel } from "./TrendMap";
import { TrendDetail, pairs } from "./TrendDetail";

type Tab = "map" | "matrix" | "list" | "live";

export function TrendsClient({ live, initialCluster }: { live: LiveTrends; initialCluster?: number }) {
  const s = useDemo();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("map");
  const [sel, setSel] = useState<Sel>(initialCluster != null && CLUSTERS[initialCluster] ? { t: "cluster", c: initialCluster } : { t: "summary" });
  const [mxSel, setMxSel] = useState<Sel>({ t: "pair", c: 0, p: "pB" });
  const [period, setPeriod] = useState<"24" | "72">("72");
  const [drawer, setDrawer] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [liveFilter, setLiveFilter] = useState<string>("all");

  const [now] = useState(() => Date.now());
  const items = useMemo(() => {
    if (period === "72") return live.items;
    const cut = now - 24 * 3600 * 1000;
    return live.items.filter((i) => Date.parse(i.publishedAt ?? i.fetchedAt) >= cut);
  }, [live.items, period, now]);
  const graph = useMemo(() => buildGraph(items), [items]);
  const sigCount = graph.nodes.filter((n) => n.type === "sig").length;
  const oppCount = pairs().filter((x) => x.s >= 60).length;
  const run = live.lastRun;
  const liveStates = (["gnews", "youtube"] as const).map((k) => sourceState(live, k).state);
  const liveConfigured = liveStates.filter((x) => x !== "unconfigured").length;
  const totalSrc = liveConfigured + MOCK_SOURCES.length;
  const okSrc = liveStates.filter((x) => x === "ok").length + MOCK_SOURCES.filter((x) => x.ok).length;

  const runRadar = async () => {
    setRunning(true);
    try {
      const r = await fetch("/api/radar/run", { method: "POST" });
      const j = (await r.json().catch(() => ({}))) as { message?: string };
      s.toast(j.message ?? (r.ok ? "Radar dijalankan" : "Radar gagal dijalankan"), r.ok ? "ok" : "err");
      if (r.ok) setTimeout(() => router.refresh(), 45000);
    } catch {
      s.toast("Tidak bisa menghubungi server", "err");
    } finally {
      setRunning(false);
    }
  };

  const cellStyle = (v: number) => (v >= 75 ? { background: "#C6F432", color: "#0C1424" } : v >= 50 ? { background: `rgba(91,76,245,${0.18 + (v - 50) / 100})`, color: "var(--ink)" } : { background: "var(--surface2)", color: "var(--ink3)", border: "1px solid var(--line)" });
  const liveRows = items.filter((i) => liveFilter === "all" || i.cluster === liveFilter);

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>Trend Research</h1>
          <p>
            Radar berjalan otomatis tiap 24 jam lewat n8n · {run ? <>terakhir <b>{fmtWhen(run.startedAt)}</b></> : <b>{live.configured ? "belum pernah jalan" : "n8n belum terhubung (mode contoh)"}</b>} · niche <b>Manufaktur &amp; Industri</b>
          </p>
        </div>
        <div className="tools">
          <div className="seg" role="group" aria-label="Periode sinyal live">
            <button className={period === "24" ? "on" : ""} onClick={() => setPeriod("24")}>24 jam</button>
            <button className={period === "72" ? "on" : ""} onClick={() => setPeriod("72")}>3 hari</button>
          </div>
          {can.runRadar(s.user.role)
            ? <button className="btn" onClick={runRadar} disabled={running}><Icon name="refresh" />{running ? "Menjalankan…" : "Jalankan radar"}</button>
            : <span title="Hanya Admin"><button className="btn" disabled><Icon name="lock" />Jalankan radar</button></span>}
        </div>
      </div>

      <div className="grid g4">
        <Kpi live label="Sinyal terpetakan" value={sigCount} delta={graph.liveCount ? `${graph.liveCount} live` : "contoh"} tone={graph.liveCount ? "up" : "flat"} spark={[12, 14, 13, 18, 17, 22, 24, 30]} color="#5B4CF5" />
        <Kpi label="Klaster tren terdeteksi" value={CLUSTERS.length} delta="+2 baru" spark={[3, 3, 4, 4, 5, 5, 6]} color="#2DD4BF" />
        <Kpi label="Peluang konten untuk produkmu" value={oppCount} delta="skor ≥ 60" spark={[4, 5, 5, 7, 6, 8, 8]} color="#84CC16" />
        <Kpi label="Sumber data sehat" value={`${okSrc}/${totalSrc}`} delta={okSrc < totalSrc ? `${totalSrc - okSrc} bermasalah` : "semua OK"} tone={okSrc < totalSrc ? "bad" : "up"} spark={[5, 5, 5, 5, 5, 4, 4]} color="#F59E0B" />
      </div>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "map"} className={`tab ${tab === "map" ? "on" : ""}`} onClick={() => setTab("map")}>Peta Tren <span className="cnt">SNA</span></button>
        <button role="tab" aria-selected={tab === "matrix"} className={`tab ${tab === "matrix" ? "on" : ""}`} onClick={() => setTab("matrix")}>Matriks Tren ↔ Produk <span className="cnt">6 × 4</span></button>
        <button role="tab" aria-selected={tab === "list"} className={`tab ${tab === "list" ? "on" : ""}`} onClick={() => setTab("list")}>Daftar Topik <span className="cnt">{KEYWORDS.length}</span></button>
        <button role="tab" aria-selected={tab === "live"} className={`tab ${tab === "live" ? "on" : ""}`} onClick={() => setTab("live")}><span className="livedot" />Sinyal live <span className="cnt">{items.length}</span></button>
      </div>

      {tab === "map" && (
        <div className="mapgrid">
          <TrendMap graph={graph} sel={sel} onSelect={setSel} />
          <div className="card detail"><TrendDetail sel={sel} onSelect={setSel} graph={graph} live={live} onDraft={setDrawer} /></div>
        </div>
      )}

      {tab === "matrix" && (
        <div className="grid g-side">
          <div className="card mx" style={{ padding: 18, overflow: "auto" }}>
            <div className="eyebrow">Skor relevansi tren ↔ produk · diurutkan AI, alasan wajib ada</div>
            <p className="faint small mt4" style={{ margin: "4px 6px 10px" }}>Klik sel untuk melihat <b>kenapa</b> tren itu relevan, angle konten, platform terbaik, dan risk flag.</p>
            <table>
              <thead><tr><th className="rh">Klaster tren</th>{PRODUCTS.map((p) => <th key={p.id}>◆ {p.name}</th>)}</tr></thead>
              <tbody>
                {CLUSTERS.map((c) => (
                  <tr key={c.id}>
                    <td className="rh"><span className="dot" style={{ background: c.color }} /> {c.sensitive ? "⚠ " : ""}{c.name}<small>▲ {c.growth} · {c.age}{c.sensitive ? " · sensitif" : ""}</small></td>
                    {PRODUCTS.map((p) => {
                      const v = SCORE[c.id][p.id as ProductId];
                      const on = mxSel.t === "pair" && mxSel.c === c.id && mxSel.p === p.id;
                      const fb = s.trendFeedback[`${c.id}-${p.id}`];
                      return <td key={p.id}><button className={`cell ${on ? "sel" : ""}`} style={cellStyle(v)} onClick={() => setMxSel({ t: "pair", c: c.id, p: p.id })}>{v}<small>{fb === "saved" ? "✓ disimpan" : fb === "dismissed" ? "ditolak" : v >= 75 ? "kuat" : v >= 50 ? "sedang" : "rendah"}</small></button></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card detail" style={{ maxHeight: 720 }}><TrendDetail sel={mxSel} onSelect={setMxSel} graph={graph} live={live} onDraft={setDrawer} /></div>
        </div>
      )}

      {tab === "list" && (
        <div className="card" style={{ overflow: "hidden" }}>
          <table className="tbl">
            <thead><tr><th>Topik / hashtag</th><th>Klaster</th><th>Sumber</th><th>Sentimen</th><th>Pertumbuhan</th><th>Produk paling cocok</th></tr></thead>
            <tbody>
              {[...KEYWORDS].sort((a, b) => parseInt(b.g) - parseInt(a.g)).map((k) => {
                const c = CLUSTERS[k.k];
                const best = PRODUCTS.map((p) => ({ p, s: SCORE[k.k][p.id as ProductId] })).sort((a, b) => b.s - a.s)[0];
                return (
                  <tr key={k.id} className="click" onClick={() => { setSel({ t: "kw", id: k.id }); setTab("map"); }}>
                    <td><b>{k.label}</b></td>
                    <td><span className="plat"><span className="dot" style={{ background: c.color }} />{c.sensitive ? "⚠ " : ""}{c.name}</span></td>
                    <td><span className="plat">{PLAT[k.p].n} {PLAT[k.p].live ? <span className="tag-live">LIVE</span> : <span className="tag-mock">CONTOH</span>}</span></td>
                    <td><span className="plat"><span className="dot" style={{ background: SENT_COLOR[String(k.s)] }} />{SENT_NAME[String(k.s)]}</span></td>
                    <td className="pos bold">{k.g}</td>
                    <td>{c.sensitive ? <span className="faint">— (sensitif)</span> : <span className="row">◆ {best.p.short} <Score s={best.s} /></span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "live" && (
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-h">
            <h3><span className="livedot" />Sinyal live dari n8n</h3>
            <span className="sub">Google News & YouTube · {period === "24" ? "24 jam" : "3 hari"} terakhir · sentimen = heuristik kata kunci</span>
            <div className="act">
              <select className="select" style={{ width: 230, padding: "6px 10px" }} value={liveFilter} onChange={(e) => setLiveFilter(e.target.value)} aria-label="Filter klaster">
                <option value="all">Semua klaster</option>
                {CLUSTERS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="card-b" style={{ padding: 0, marginTop: 12 }}>
            {liveRows.length === 0 ? (
              <Empty title={live.configured ? "Belum ada sinyal untuk periode ini" : "Radar n8n belum terhubung"}>
                {live.configured ? "Jalankan radar atau tunggu jadwal 06:00 WIB." : "Di lingkungan ini database/n8n belum aktif, jadi peta memakai data contoh. Setelah deploy dengan Docker Compose, sinyal asli muncul di sini."}
              </Empty>
            ) : (
              <table className="tbl">
                <thead><tr><th>Judul</th><th>Sumber</th><th>Klaster</th><th>Sentimen</th><th>Waktu</th><th /></tr></thead>
                <tbody>
                  {liveRows.slice(0, 150).map((it) => {
                    const c = CLUSTERS.find((x) => x.slug === it.cluster)!;
                    const sn = heuristicSentiment(it.title);
                    return (
                      <tr key={it.id}>
                        <td style={{ maxWidth: 520 }}><a href={it.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>{it.title}</a></td>
                        <td><span className="plat">{PLAT[it.source].n}{it.publisher ? <span className="faint" style={{ fontWeight: 500 }}> · {it.publisher}</span> : null}</span></td>
                        <td><span className="plat"><span className="dot" style={{ background: c.color }} />{c.name}</span></td>
                        <td><span className="plat"><span className="dot" style={{ background: SENT_COLOR[String(sn)] }} />{SENT_NAME[String(sn)]}</span></td>
                        <td className="faint" style={{ whiteSpace: "nowrap" }}>{it.publishedAt ? fmtWhen(it.publishedAt) : "—"}</td>
                        <td><a className="btn xs" href={it.url} target="_blank" rel="noopener noreferrer"><Icon name="ext" size={12} /></a></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      <DraftDrawer id={drawer} onClose={() => setDrawer(null)} />
    </div>
  );
}
