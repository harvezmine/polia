"use client";

import { useMemo, useRef, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { ANALYTICS_PLATFORMS, FOLLOWERS, ORIGIN_PERF, PILLAR_PERF, reachSeries } from "@/lib/mock/ops";
import { pillarById, productById } from "@/lib/mock/brand";
import { at, fmtDate, fmtNum, fmtWhen } from "@/lib/time";
import { Icon, PlatformIcon } from "../Icon";
import { Kpi } from "../ui";
import { DraftDrawer } from "../DraftDrawer";

/* ---------- reach 30 hari: satu seri (total), crosshair + tooltip berisi rincian platform ---------- */
function ReachChart({ range }: { range: 7 | 30 }) {
  const all = useMemo(() => reachSeries(), []);
  const data = all.slice(-range).map((r) => ({ day: r.day, total: ANALYTICS_PLATFORMS.reduce((a, p) => a + r[p.key], 0), row: r }));
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const W = 760, H = 240, pl = 44, pr = 12, pt = 12, pb = 26;
  const max = Math.ceil(Math.max(...data.map((d) => d.total)) / 2000) * 2000;
  const x = (i: number) => pl + (i / (data.length - 1)) * (W - pl - pr);
  const y = (v: number) => pt + (1 - v / max) * (H - pt - pb);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d.total).toFixed(1)}`).join(" ");
  const ticks = [0, max / 2, max];
  const h = hover != null ? data[hover] : null;
  const peak = data.reduce((m, d, i) => (d.total > data[m].total ? i : m), 0);

  return (
    <div ref={box} style={{ position: "relative" }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Total reach ${range} hari`}
        onMouseMove={(e) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - pl) / (W - pl - pr)) * (data.length - 1))))); }}
        onMouseLeave={() => setHover(null)}>
        <g className="grid">{ticks.map((t) => <line key={t} x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} />)}</g>
        <g className="axis">
          {ticks.map((t) => <text key={t} x={pl - 8} y={y(t) + 3.5} textAnchor="end">{fmtNum(t)}</text>)}
          {data.map((d, i) => (i % (range === 30 ? 5 : 1) === 0 || i === data.length - 1) && <text key={i} x={x(i)} y={H - 6} textAnchor="middle">{fmtDate(at(d.day, 12))}</text>)}
        </g>
        <path d={`${line} L${x(data.length - 1)} ${y(0)} L${x(0)} ${y(0)}Z`} fill="var(--viz-1)" opacity={0.1} />
        <path d={line} fill="none" stroke="var(--viz-1)" strokeWidth={2} strokeLinejoin="round" />
        <g>
          <circle cx={x(peak)} cy={y(data[peak].total)} r={4} fill="var(--viz-1)" stroke="var(--surface)" strokeWidth={2} />
          <text x={x(peak)} y={y(data[peak].total) - 10} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">Puncak {fmtNum(data[peak].total)}</text>
        </g>
        {h && hover != null && <>
          <line x1={x(hover)} x2={x(hover)} y1={pt} y2={H - pb} stroke="var(--ink3)" strokeDasharray="3 3" />
          <circle cx={x(hover)} cy={y(h.total)} r={4.5} fill="var(--viz-1)" stroke="var(--surface)" strokeWidth={2} />
        </>}
      </svg>
      {h && hover != null && (
        <div className="viz-tip" style={{ left: `calc(${(x(hover) / W) * 100}% + ${hover > data.length / 2 ? -190 : 12}px)`, top: 8 }}>
          <b>{fmtDate(at(h.day, 12), { weekday: "long", day: "numeric", month: "short" })}</b>
          <div className="r"><span>Total reach</span><span>{h.total.toLocaleString("id-ID")}</span></div>
          {ANALYTICS_PLATFORMS.map((p) => <div key={p.key} className="r"><span className="row" style={{ gap: 5 }}><PlatformIcon platform={p.key} size={12} />{p.name}</span><span>{h.row[p.key].toLocaleString("id-ID")}</span></div>)}
        </div>
      )}
    </div>
  );
}

function HBars({ rows, unit, emphasis }: { rows: { label: React.ReactNode; value: number; key: string; sub?: string }[]; unit?: string; emphasis?: string }) {
  const max = Math.max(...rows.map((r) => r.value));
  const [hov, setHov] = useState<string | null>(null);
  return (
    <div>
      {rows.map((r) => (
        <div key={r.key} className="hbar" onMouseEnter={() => setHov(r.key)} onMouseLeave={() => setHov(null)} title={r.sub}>
          <div className="small ellipsis" style={{ fontWeight: 600 }}>{r.label}</div>
          <div className="track"><div className="fill" style={{ width: `${(r.value / max) * 100}%`, background: emphasis && r.key !== emphasis ? "var(--viz-neutral)" : undefined }} /></div>
          <div className="val small">{unit === "%" ? `${r.value.toFixed(1).replace(".", ",")}%` : fmtNum(r.value)}</div>
          {hov === r.key && r.sub && <div className="viz-tip" style={{ right: 0, top: -34, minWidth: 0 }}>{r.sub}</div>}
        </div>
      ))}
    </div>
  );
}

const HOURS = ["06–09", "09–12", "12–15", "15–18", "18–21", "21–24"];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
function Heatmap() {
  const vals = useMemo(() => DAYS.map((_, d) => HOURS.map((_, h) => {
    const base = [0.75, 0.55, 0.6, 0.5, 0.95, 0.65][h];
    const wd = d >= 5 ? (h === 4 ? 1.05 : 0.6) : 1;
    const boost = (d === 1 || d === 2 || d === 3) && h === 0 ? 1.35 : 1;
    return Math.round(Math.min(1, base * wd * boost * (0.9 + ((d * 7 + h * 3) % 5) / 25)) * 100) / 10;
  })), []);
  const [hov, setHov] = useState<[number, number] | null>(null);
  return (
    <div style={{ position: "relative" }}>
      <div className="heat" style={{ gridTemplateColumns: `44px repeat(${HOURS.length}, 1fr)` }}>
        <span />
        {HOURS.map((h) => <span key={h} className="faint tiny" style={{ textAlign: "center" }}>{h}</span>)}
        {DAYS.map((d, i) => (
          <div key={d} style={{ display: "contents" }}>
            <span className="faint small" style={{ alignSelf: "center" }}>{d}</span>
            {vals[i].map((v, j) => (
              <div key={j} className="c" style={{ background: `color-mix(in oklab, var(--seq-hi) ${Math.round(v * 10)}%, var(--seq-lo))` }}
                onMouseEnter={() => setHov([i, j])} onMouseLeave={() => setHov(null)} aria-label={`${d} ${HOURS[j]}: engagement ${v}`} />
            ))}
          </div>
        ))}
      </div>
      {hov && <div className="viz-tip" style={{ top: -6, right: 0 }}><b>{DAYS[hov[0]]} · {HOURS[hov[1]]} WIB</b><div className="r"><span>Indeks engagement</span><span>{vals[hov[0]][hov[1]].toFixed(1).replace(".", ",")} / 10</span></div></div>}
      <div className="row mt8 faint tiny" style={{ gap: 6 }}>Rendah<span style={{ width: 90, height: 8, borderRadius: 4, background: "linear-gradient(90deg, var(--seq-lo), var(--seq-hi))" }} />Tinggi · semua platform</div>
    </div>
  );
}

export function AnalyticsClient() {
  const s = useDemo();
  const [range, setRange] = useState<7 | 30>(30);
  const [drawer, setDrawer] = useState<string | null>(null);
  const series = useMemo(() => reachSeries(), []);
  const perPlat = ANALYTICS_PLATFORMS.map((p) => ({ key: p.key, label: <span className="row" style={{ gap: 6 }}><PlatformIcon platform={p.key} size={14} />{p.name}</span>, value: series.slice(-range).reduce((a, r) => a + r[p.key], 0) })).sort((a, b) => b.value - a.value);
  const total = perPlat.reduce((a, b) => a + b.value, 0);
  const posts = s.drafts.filter((d) => d.metrics && d.metrics.impressions > 0).map((d) => {
    const m = d.metrics!; const eng = m.reactions + m.comments + m.shares + m.saves;
    return { d, eng, er: (eng / m.impressions) * 100 };
  }).sort((a, b) => b.er - a.er);

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Analytics</h1><p>Performa per posting, platform, pilar, dan asal ide. Data ini juga dipakai untuk menyetel skor tren dan saran ide (feedback loop).</p></div>
        <div className="tools">
          <div className="seg"><button className={range === 7 ? "on" : ""} onClick={() => setRange(7)}>7 hari</button><button className={range === 30 ? "on" : ""} onClick={() => setRange(30)}>30 hari</button></div>
          <button className="btn" onClick={() => s.toast("Demo: laporan PDF dikirim ke email & WhatsApp tiap Senin", "info")}><Icon name="doc" />Laporan PDF</button>
        </div>
      </div>

      <div className="grid g4">
        <Kpi label={`Reach ${range} hari`} value={fmtNum(total)} delta="+24%" spark={series.slice(-range).map((r) => ANALYTICS_PLATFORMS.reduce((a, p) => a + r[p.key], 0))} color="var(--viz-1)" />
        <Kpi label="Engagement rate rata-rata" value="6,1%" delta="+0,8 poin" />
        <Kpi label="Posting tayang" value={range === 30 ? 28 : 7} delta={range === 30 ? "+6" : "+2"} />
        <Kpi label="Follower baru" value={`+${fmtNum(FOLLOWERS.reduce((a, f) => a + f.delta, 0))}`} delta="semua akun" tone="flat" />
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-h"><h3>Total reach harian</h3><span className="sub">arahkan kursor untuk rincian per platform</span></div>
          <div className="card-b"><ReachChart key={range} range={range} /></div>
        </div>
        <div className="card">
          <div className="card-h"><h3>Reach per platform</h3><span className="sub">{range} hari</span></div>
          <div className="card-b"><HBars rows={perPlat} /></div>
        </div>
      </div>

      <div className="grid g3">
        <div className="card">
          <div className="card-h"><h3>Asal ide vs engagement</h3></div>
          <div className="card-b">
            <HBars rows={ORIGIN_PERF.map((o) => ({ key: o.key, label: o.label, value: o.er, sub: `${o.posts} posting · reach ${fmtNum(o.reach)}` }))} unit="%" emphasis="trend" />
            <div className="note violet mt12"><Icon name="sparkles" size={15} /><span>Konten dari tren Polia rata-rata <b>+58%</b> engagement dibanding ide manual.</span></div>
          </div>
        </div>
        <div className="card">
          <div className="card-h"><h3>Engagement rate per pilar</h3></div>
          <div className="card-b">
            <HBars rows={PILLAR_PERF.map((p) => ({ key: p.id, label: <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: pillarById(p.id).color }} />{pillarById(p.id).name}</span>, value: p.er, sub: `${p.posts} posting` })).sort((a, b) => b.value - a.value)} unit="%" />
            <p className="faint tiny mt8">Behind the scenes paling tinggi, promo paling rendah. Saran ide minggu depan menaikkan porsi BTS.</p>
          </div>
        </div>
        <div className="card">
          <div className="card-h"><h3>Jam terbaik</h3><span className="sub">indeks engagement</span></div>
          <div className="card-b"><Heatmap /></div>
        </div>
      </div>

      <div className="grid g-main">
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-h"><h3>Posting dengan engagement tertinggi</h3></div>
          <table className="tbl" style={{ marginTop: 10 }}>
            <thead><tr><th>Posting</th><th>Platform</th><th>Tayang</th><th className="num">Impresi</th><th className="num">Interaksi</th><th className="num">ER</th></tr></thead>
            <tbody>
              {posts.map(({ d, eng, er }) => (
                <tr key={d.id} className="click" onClick={() => setDrawer(d.id)}>
                  <td><b>{d.title}</b><div className="faint tiny">{productById(d.productId)?.short ?? "Umum"} · {d.origin === "trend" ? "dari tren" : d.origin === "chat" ? "dari chat" : "manual"}</div></td>
                  <td><span className="row" style={{ gap: 3 }}>{d.variants.map((v, i) => <PlatformIcon key={i} platform={v.platform} size={15} />)}</span></td>
                  <td className="small faint">{fmtWhen(d.publishedAt!)}</td>
                  <td className="num">{d.metrics!.impressions.toLocaleString("id-ID")}</td>
                  <td className="num">{eng.toLocaleString("id-ID")}</td>
                  <td className="num bold">{er.toFixed(1).replace(".", ",")}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-h"><h3>Follower per akun</h3><span className="sub">{range} hari</span></div>
          <div className="card-b">
            {FOLLOWERS.map((f) => (
              <div key={f.platform} className="li">
                <PlatformIcon platform={f.platform.toLowerCase().startsWith("linkedin") ? "linkedin" : f.platform.toLowerCase()} />
                <span className="grow t">{f.platform}</span>
                <span className="bold">{f.now.toLocaleString("id-ID")}</span>
                <span className="badge green" style={{ minWidth: 64, justifyContent: "center" }}>+{f.delta.toLocaleString("id-ID")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DraftDrawer id={drawer} onClose={() => setDrawer(null)} />
    </div>
  );
}
