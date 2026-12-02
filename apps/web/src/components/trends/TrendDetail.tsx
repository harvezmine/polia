"use client";

import { CLUSTERS, KEYWORDS, OPP, PLAT, SCORE, SENT_COLOR, SENT_NAME, MOCK_SOURCES, SAMPLE_SIGNALS } from "@/lib/mock/trends";
import { PRODUCTS, productById, type ProductId } from "@/lib/mock/brand";
import type { Graph, GNode } from "@/lib/trends/graph";
import type { LiveTrends } from "@/lib/live-types";
import { useDemo } from "@/lib/demo/store";
import { can } from "@/lib/session";
import { fmtWhen } from "@/lib/time";
import { Icon } from "../Icon";
import { Score, SentBar, LockHint } from "../ui";
import type { Sel } from "./TrendMap";
import { useState } from "react";
import { sourceState, STATE_COLOR, STATE_LABEL } from "@/lib/radar-status";

export const pairs = () => CLUSTERS.flatMap((c) => PRODUCTS.map((p) => ({ c, p, s: SCORE[c.id][p.id as ProductId] }))).filter((x) => !x.c.sensitive).sort((a, b) => b.s - a.s);

function LiveTag({ live }: { live: boolean }) {
  return live ? <span className="tag-live">LIVE</span> : <span className="tag-mock">CONTOH</span>;
}

function Actions({ c, p, onDraft }: { c: number; p: string; onDraft: (draftId: string) => void }) {
  const s = useDemo();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const fb = s.trendFeedback[`${c}-${p}`];
  if (!can.curateTrends(s.user.role)) return <div className="mt16"><LockHint text="Role Viewer hanya bisa melihat. Ganti role di pojok kanan atas." /></div>;
  if (fb === "dismissed") return <div className="note mt16"><Icon name="info" size={15} />Kamu menolak kecocokan ini. Alasannya dipakai sebagai feedback untuk skor berikutnya.</div>;
  if (rejecting) return (
    <div className="col mt16">
      <div className="row wrap" style={{ gap: 6 }}>
        {["Tidak relevan untuk produk ini", "Tren sudah lewat", "Terlalu sensitif", "Sudah pernah dibuat"].map((r) => (
          <button key={r} className={`mchip ${reason === r ? "up" : ""}`} onClick={() => setReason(r)} style={{ cursor: "pointer" }}>{r}</button>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "flex-end" }}>
        <button className="btn" onClick={() => setRejecting(false)}>Batal</button>
        <button className="btn danger solid" onClick={() => { s.dismissTrend(c, p, reason); setRejecting(false); }}>Tolak kecocokan</button>
      </div>
    </div>
  );
  return (
    <div className="row mt16" style={{ gap: 8 }}>
      <button className="btn lime grow" disabled={fb === "saved"} onClick={() => s.saveTrend(c, p)}><Icon name="plus" />{fb === "saved" ? "Sudah di backlog" : "Simpan jadi ide"}</button>
      <button className="btn primary grow" onClick={() => { const d = s.draftFromTrend(c, p); if (d) onDraft(d.id); }}><Icon name="sparkles" />Buat draf</button>
      <button className="btn" onClick={() => setRejecting(true)}>Tolak</button>
    </div>
  );
}

export function TrendDetail({ sel, onSelect, graph, live, onDraft }: { sel: Sel; onSelect: (s: Sel) => void; graph: Graph; live: LiveTrends; onDraft: (id: string) => void }) {
  const s = useDemo();
  const back = (to: Sel, label: string) => <button className="linkbtn" style={{ marginBottom: 12 }} onClick={() => onSelect(to)}>← {label}</button>;

  if (sel.t === "summary") {
    const top = pairs().filter((x) => x.s >= 60);
    const run = live.lastRun;
    return (
      <>
        <div className="eyebrow"><span className="ai">✦ AI</span>Ringkasan radar hari ini</div>
        <h2 className="mt8">{top.length} peluang konten untuk produkmu</h2>
        <p className="narr mt8">Klik klaster di peta atau di legenda untuk membaca narasinya. Setiap rekomendasi punya alasan yang merujuk ke data produk.</p>
        <div className="sec">
          <h4>Peluang teratas</h4>
          {top.slice(0, 5).map((x) => {
            const fb = s.trendFeedback[`${x.c.id}-${x.p.id}`];
            return (
              <button key={`${x.c.id}-${x.p.id}`} className="opp" onClick={() => onSelect({ t: "pair", c: x.c.id, p: x.p.id })}>
                <div className="r"><span className="dot" style={{ background: x.c.color }} /><span className="nm">{x.c.name}</span>{fb && <span className={`badge ${fb === "saved" ? "green" : "gray"}`}>{fb === "saved" ? "Disimpan" : "Ditolak"}</span>}<Score s={x.s} /></div>
                <p>→ <b>{x.p.name}</b> · {OPP[`${x.c.id}-${x.p.id}`].plat.join(", ")}</p>
              </button>
            );
          })}
        </div>
        <div className="sec">
          <h4>⚠ Perlu hati-hati</h4>
          <div className="risk"><Icon name="warn" size={15} /><span><b>Isu upah & tenaga kerja</b> sedang naik (+75%) dengan sentimen 60% negatif. Polia tidak menyarankan konten promosi yang menumpang isu ini.</span></div>
        </div>
        <div className="sec">
          <h4>Status sumber · n8n Trend Radar</h4>
          {([["Google News RSS (ID)", "gnews"], ["YouTube Data API (ID)", "youtube"]] as const).map(([label, key]) => {
            const { state, src } = sourceState(live, key);
            const color = STATE_COLOR[state];
            const text = state === "ok" ? `OK · ${src!.count} sinyal` : state === "failed" ? src?.note ?? "Gagal" : STATE_LABEL[state];
            return <div key={key} className="srcrow"><span className="dot" style={{ background: color }} />{label} <LiveTag live /><span className="st" style={{ color }}>{text}</span></div>;
          })}
          {MOCK_SOURCES.map((x) => (
            <div key={x.key} className="srcrow"><span className="dot" style={{ background: x.ok ? "var(--pos)" : "var(--neg)" }} />{x.label} <LiveTag live={false} /><span className="st" style={{ color: x.ok ? "var(--pos)" : "var(--neg)" }}>{x.note}</span></div>
          ))}
          {run && <p className="faint small mt8">Run terakhir {fmtWhen(run.startedAt)} · {run.trigger === "manual" ? "dijalankan manual" : "terjadwal"} · {run.itemCount} sinyal</p>}
        </div>
      </>
    );
  }

  if (sel.t === "cluster") {
    const c = CLUSTERS[sel.c];
    const kws = KEYWORDS.filter((k) => k.k === c.id).sort((a, b) => b.w - a.w);
    const ps = PRODUCTS.map((p) => ({ p, s: SCORE[c.id][p.id as ProductId] })).sort((a, b) => b.s - a.s);
    const liveItems = graph.liveByCluster[c.id] ?? [];
    return (
      <>
        {back({ t: "summary" }, "Ringkasan")}
        <div className="eyebrow"><span className="dot" style={{ background: c.color }} />Klaster tren</div>
        <h2 className="mt8">{c.sensitive ? "⚠ " : ""}{c.name}</h2>
        <div className="row wrap mt8" style={{ gap: 6 }}>
          <span className="mchip up">▲ {c.growth}</span><span className="mchip">Umur {c.age}</span><span className="mchip">{kws.length} topik</span>
          {liveItems.length > 0 && <span className="mchip"><span className="livedot" />{liveItems.length} sinyal live</span>}
          {c.sensitive && <span className="mchip risk">Topik sensitif</span>}
        </div>
        <div className="sec"><h4><span className="ai">✦ AI</span> Narasi klaster</h4><p className="narr">{c.narr}</p></div>
        <div className="sec"><h4>Sentimen</h4><SentBar sent={c.sent} /></div>
        <div className="sec">
          <h4>Sinyal terbaru {liveItems.length > 0 && <span className="tag-live">LIVE</span>}</h4>
          {liveItems.length > 0 ? liveItems.slice(0, 5).map((it) => (
            <a key={it.id} href={it.url} target="_blank" rel="noopener noreferrer" className="srcrow" style={{ alignItems: "flex-start" }}>
              <span className="dot" style={{ background: PLAT[it.source].c, marginTop: 5, outline: "1px solid var(--line)" }} />
              <span className="grow"><span style={{ fontWeight: 600 }}>{it.title}</span><br /><span className="faint tiny">{PLAT[it.source].n}{it.publisher ? ` · ${it.publisher}` : ""}{it.publishedAt ? ` · ${fmtWhen(it.publishedAt)}` : ""}</span></span>
              <Icon name="ext" size={13} />
            </a>
          )) : SAMPLE_SIGNALS[c.id].slice(0, 3).map((t) => <div key={t} className="srcrow"><span className="dot" style={{ background: "var(--ink3)" }} /><span className="grow">{t}</span><LiveTag live={false} /></div>)}
        </div>
        <div className="sec"><h4>Topik khas</h4><div className="kws">{kws.map((k) => <button key={k.id} className="kw" style={{ cursor: "pointer" }} onClick={() => onSelect({ t: "kw", id: k.id })}>{k.label}</button>)}</div></div>
        <div className="sec">
          <h4>Peluang untuk produkmu</h4>
          {c.sensitive && <div className="risk"><Icon name="warn" size={15} /><span>Klaster ini ditandai sensitif. Semua skor dibatasi di bawah 25 dan tidak masuk ide harian.</span></div>}
          {ps.map((x) => (
            <button key={x.p.id} className="opp" onClick={() => onSelect({ t: "pair", c: c.id, p: x.p.id })}>
              <div className="r"><span className="nm">◆ {x.p.name}</span><Score s={x.s} /></div>
              <p>{OPP[`${c.id}-${x.p.id}`]?.angle ?? "Relevansi rendah."}</p>
            </button>
          ))}
        </div>
      </>
    );
  }

  if (sel.t === "pair") {
    const c = CLUSTERS[sel.c];
    const p = productById(sel.p)!;
    const sc = SCORE[c.id][p.id];
    const o = OPP[`${c.id}-${p.id}`];
    return (
      <>
        {back({ t: "cluster", c: c.id }, c.name)}
        <div className="eyebrow"><span className="ai">✦ AI</span>Kecocokan tren ↔ produk</div>
        <h2 className="mt8"><span style={{ color: c.color }}>●</span> {c.name}<br /><span className="faint">→</span> ◆ {p.name}</h2>
        <div className="row wrap mt8" style={{ gap: 6 }}><span className={`score ${sc >= 75 ? "s-hi" : sc >= 50 ? "s-md" : "s-lo"}`} style={{ fontSize: 14 }}>{sc} / 100</span><span className="mchip up">▲ {c.growth}</span><span className="mchip">Umur {c.age}</span></div>
        {o ? (
          <>
            <div className="sec"><h4>Kenapa relevan</h4><div className="why">{o.why}<div className="src">📎 Sumber fakta: data produk · <b>{o.src}</b></div></div></div>
            <div className="sec"><h4>Angle konten yang disarankan</h4><div className="angle">{o.angle}</div></div>
            <div className="sec"><h4>Platform terbaik</h4><div className="row wrap" style={{ gap: 6 }}>{o.plat.map((x) => <span key={x} className="mchip">{x}</span>)}</div></div>
            <div className="sec"><h4>Risk flags</h4>{o.risk.length ? o.risk.map((r) => <div key={r} className="risk"><Icon name="warn" size={15} /><span>{r}</span></div>) : <span className="pos small bold">✓ Tidak ada risiko terdeteksi</span>}</div>
            <Actions c={c.id} p={p.id} onDraft={onDraft} />
          </>
        ) : (
          <div className="sec"><div className="why">Relevansi rendah: tidak ada titik temu yang kuat antara tren ini dan data produk {p.name}. Polia tidak menyarankan konten.</div></div>
        )}
      </>
    );
  }

  if (sel.t === "kw" || sel.t === "sig") {
    const node = graph.nodes.find((n) => n.id === sel.id) as GNode | undefined;
    if (!node) return null;
    const kwId = sel.t === "kw" ? sel.id : (graph.links.find((l) => (typeof l.source === "string" ? l.source : l.source.id) === sel.id)?.target as GNode | string | undefined);
    const kw = KEYWORDS.find((k) => k.id === (typeof kwId === "string" ? kwId : kwId?.id));
    if (sel.t === "sig") {
      return (
        <>
          {back({ t: "cluster", c: node.k }, CLUSTERS[node.k].name)}
          <div className="eyebrow">Sinyal · {PLAT[node.p!].n} <LiveTag live={!!node.live} /></div>
          <h2 className="mt8">{node.title}</h2>
          <div className="row wrap mt8" style={{ gap: 6 }}>
            <span className="mchip"><span className="dot" style={{ background: SENT_COLOR[String(node.s)] }} />{SENT_NAME[String(node.s)]}{node.live ? " (heuristik)" : ""}</span>
            {node.publisher && <span className="mchip">{node.publisher}</span>}
            {node.at && <span className="mchip">{fmtWhen(node.at)}</span>}
          </div>
          {node.url && <a className="btn mt16" href={node.url} target="_blank" rel="noopener noreferrer"><Icon name="ext" />Buka sumber asli</a>}
          {!node.live && <p className="faint small mt16">Sinyal contoh. Sinyal LIVE berasal dari Google News & YouTube yang ditarik n8n.</p>}
          {kw && <div className="sec"><h4>Terhubung ke topik</h4><button className="opp" onClick={() => onSelect({ t: "kw", id: kw.id })}><div className="r"><span className="nm">{kw.label}</span><span className="mchip up">{kw.g}</span></div></button></div>}
        </>
      );
    }
    const k = kw!;
    const c = CLUSTERS[k.k];
    const sigs = graph.links.filter((l) => l.kind === "sig" && (typeof l.target === "string" ? l.target : l.target.id) === k.id).map((l) => (typeof l.source === "string" ? graph.nodes.find((n) => n.id === l.source) : l.source)).filter(Boolean) as GNode[];
    const liveSigs = sigs.filter((x) => x.live);
    return (
      <>
        {back({ t: "cluster", c: c.id }, c.name)}
        <div className="eyebrow"><span className="dot" style={{ background: c.color }} />Topik · {PLAT[k.p].n}</div>
        <h2 className="mt8">{k.label}</h2>
        <div className="row wrap mt8" style={{ gap: 6 }}><span className="mchip up">▲ {k.g}</span><span className="mchip"><span className="dot" style={{ background: SENT_COLOR[String(k.s)] }} />{SENT_NAME[String(k.s)]}</span><span className="mchip">{sigs.length} sinyal terkait</span>{liveSigs.length > 0 && <span className="mchip"><span className="livedot" />{liveSigs.length} live</span>}</div>
        <div className="sec">
          <h4>Contoh sinyal</h4>
          {sigs.slice(0, 6).map((x) => (
            <button key={x.id} className="srcrow" style={{ width: "100%", background: "none", border: "none", borderTop: "1px dashed var(--line)", textAlign: "left", padding: "7px 0" }} onClick={() => onSelect({ t: "sig", id: x.id })}>
              <span className="dot" style={{ background: PLAT[x.p!].c, outline: "1px solid var(--line)" }} />
              <span className="grow ellipsis">{x.title}</span>
              <LiveTag live={!!x.live} />
            </button>
          ))}
        </div>
        <div className="sec">
          <h4>Produk terkait</h4>
          {PRODUCTS.map((p) => ({ p, s: SCORE[k.k][p.id as ProductId] })).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => (
            <button key={x.p.id} className="opp" onClick={() => onSelect({ t: "pair", c: k.k, p: x.p.id })}><div className="r"><span className="nm">◆ {x.p.name}</span><Score s={x.s} /></div></button>
          ))}
        </div>
      </>
    );
  }

  if (sel.t === "prod") {
    const p = productById(sel.id)!;
    const cs = CLUSTERS.map((c) => ({ c, s: SCORE[c.id][p.id] })).sort((a, b) => b.s - a.s);
    return (
      <>
        {back({ t: "summary" }, "Ringkasan")}
        <div className="eyebrow"><span className="dot" style={{ background: "#C6F432" }} />Produk klien</div>
        <h2 className="mt8">◆ {p.name}</h2>
        <p className="narr mt8">{p.description}</p>
        <div className="sec"><h4>Data produk (sumber fakta AI)</h4><div className="kws">{p.usp.map((u) => <span key={u} className="kw">{u}</span>)}</div></div>
        <div className="sec"><h4>Larangan klaim</h4>{p.forbiddenClaims.map((f) => <div key={f} className="muted small" style={{ padding: "3px 0" }}>✕ {f}</div>)}</div>
        <div className="sec">
          <h4>Klaster tren paling dekat</h4>
          {cs.map((x) => (
            <button key={x.c.id} className="opp" onClick={() => onSelect({ t: "pair", c: x.c.id, p: p.id })}>
              <div className="r"><span className="dot" style={{ background: x.c.color }} /><span className="nm">{x.c.sensitive ? "⚠ " : ""}{x.c.name}</span><Score s={x.s} /></div>
            </button>
          ))}
        </div>
      </>
    );
  }
  return null;
}
