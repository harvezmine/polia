"use client";

import { useState, type DragEvent } from "react";
import Link from "next/link";
import { useDemo } from "@/lib/demo/store";
import { can } from "@/lib/session";
import { PILLARS, PERSONAS, PRODUCTS, pillarById, productById } from "@/lib/mock/brand";
import { clusterBySlug } from "@/lib/mock/trends";
import { at, dayDiff, DAY_NAMES, fmtDate, fmtTime, mondayOffset, ymdOf } from "@/lib/time";
import type { Draft, Idea } from "@/lib/mock/content";
import { Icon, PlatformIcon } from "../Icon";
import { Modal, Score, StatusBadge, LockHint } from "../ui";
import { DraftDrawer } from "../DraftDrawer";

const STATUS_COLOR: Record<string, string> = { pending_approval: "#5B4CF5", scheduled: "#2563EB", approved: "#2563EB", published: "#16A34A", failed: "#DC2626", drafting: "#8E97AB", needs_clarification: "#D97706" };
const PLATS = ["LinkedIn", "Instagram", "TikTok", "YouTube", "Facebook"];

function withDay(iso: string, dayOffset: number) {
  const t = fmtTime(iso).split(/[.:]/).map(Number);
  return at(dayOffset, t[0] ?? 9, t[1] ?? 0);
}

export function PlanningClient() {
  const s = useDemo();
  const editable = can.createDraft(s.user.role);
  const [week, setWeek] = useState(0);
  const [drawer, setDrawer] = useState<string | null>(null);
  const [idea, setIdea] = useState<Idea | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [pf, setPf] = useState<string>("all");
  const [form, setForm] = useState({ title: "", angle: "", productId: "pB", pillar: "edu", platforms: ["LinkedIn"] as string[] });

  const start = mondayOffset() + week * 7;
  const days = Array.from({ length: 7 }, (_, i) => start + i);

  const shown = (d: Draft) => pf === "all" || d.variants.some((v) => v.platform === pf);
  const calDrafts = s.drafts.filter((d) => d.scheduledAt && d.status !== "cancelled" && shown(d));
  const planned = s.ideas.filter((i) => i.status === "planned" && i.plannedAt);
  const backlog = s.ideas.filter((i) => i.status === "backlog");

  const weekItems = calDrafts.filter((d) => { const dd = dayDiff(d.scheduledAt!); return dd >= start && dd < start + 7; });
  const pillarCount: Record<string, number> = {};
  weekItems.forEach((d) => { pillarCount[d.pillar] = (pillarCount[d.pillar] ?? 0) + 1; });
  planned.filter((i) => { const dd = dayDiff(i.plannedAt!); return dd >= start && dd < start + 7; }).forEach((i) => { pillarCount[i.pillar] = (pillarCount[i.pillar] ?? 0) + 1; });
  const totalWeek = Object.values(pillarCount).reduce((a, b) => a + b, 0) || 1;

  const onDrop = (e: DragEvent, dayOffset: number | null) => {
    e.preventDefault();
    setOver(null);
    if (!editable) return;
    const raw = e.dataTransfer.getData("text/plain");
    const [kind, id] = raw.split(":");
    if (kind === "draft" && dayOffset != null) {
      const d = s.drafts.find((x) => x.id === id);
      if (!d || d.status === "published") return;
      s.reschedule(id, withDay(d.scheduledAt!, dayOffset));
      s.toast(`Dijadwalkan ulang ke ${fmtDate(at(dayOffset, 12), { weekday: "long", day: "numeric", month: "short" })}`);
    }
    if (kind === "idea") {
      s.planIdea(id, dayOffset == null ? null : at(dayOffset, 9));
      if (dayOffset != null) s.toast("Ide ditaruh di kalender");
    }
  };
  const drag = (kind: string, id: string) => (e: DragEvent) => { e.dataTransfer.setData("text/plain", `${kind}:${id}`); e.dataTransfer.effectAllowed = "move"; (e.currentTarget as HTMLElement).classList.add("dragging"); };
  const dragEnd = (e: DragEvent) => (e.currentTarget as HTMLElement).classList.remove("dragging");

  const IdeaCard = ({ i, compact }: { i: Idea; compact?: boolean }) => {
    const c = i.clusterSlug ? clusterBySlug(i.clusterSlug) : null;
    return (
      <div className="idea" draggable={editable} onDragStart={drag("idea", i.id)} onDragEnd={dragEnd} onClick={() => setIdea(i)} role="button" tabIndex={0}>
        <div className="row" style={{ gap: 6 }}>
          <span className="dot" style={{ background: pillarById(i.pillar).color }} />
          <span className="tiny faint grow">{i.origin === "trend" ? "Dari tren" : i.origin === "ai" ? "Saran AI" : "Manual"}</span>
          {i.score != null && <Score s={i.score} />}
        </div>
        <div style={{ fontWeight: 700, marginTop: 5, lineHeight: 1.3, fontSize: compact ? 11.5 : 12.5 }}>{i.title}</div>
        {!compact && <div className="faint small mt4" style={{ lineHeight: 1.4 }}>{i.angle}</div>}
        <div className="row wrap mt8" style={{ gap: 4 }}>
          {i.platforms.map((p) => <span key={p} className="mchip" style={{ fontSize: 10, padding: "1px 6px" }}>{p}</span>)}
          {c && !compact && <span className="mchip" style={{ fontSize: 10, padding: "1px 6px" }}><span className="dot" style={{ background: c.color, width: 6, height: 6 }} />{c.name}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>Content Planning</h1>
          <p>Seret ide dari backlog ke kalender, lalu minta AI membuat draf per platform. Semua slot tetap butuh approval sebelum tayang.</p>
        </div>
        <div className="tools">
          <select className="select" style={{ width: 170 }} value={pf} onChange={(e) => setPf(e.target.value)} aria-label="Filter platform">
            <option value="all">Semua platform</option>
            {["linkedin", "instagram", "tiktok", "youtube", "facebook"].map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
          </select>
          <div className="seg">
            <button onClick={() => setWeek((w) => w - 1)} aria-label="Minggu sebelumnya"><Icon name="left" size={14} /></button>
            <button className={week === 0 ? "on" : ""} onClick={() => setWeek(0)}>Minggu ini</button>
            <button onClick={() => setWeek((w) => w + 1)} aria-label="Minggu berikutnya"><Icon name="right" size={14} /></button>
          </div>
          {editable && <button className="btn" onClick={() => setAdding(true)}><Icon name="plus" />Ide baru</button>}
          {can.approveCompany(s.user.role) || editable ? (
            <button className="btn primary" onClick={() => { s.log("draft.schedule", `week${week}`, `Rencana minggu ${fmtDate(at(start, 12))} dikirim sebagai satu paket approval`); s.toast("Rencana minggu ini dikirim ke approver sebagai satu paket (WA & web)"); }} disabled={!editable}>
              <Icon name="send" />Kirim rencana minggu ini
            </button>
          ) : null}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "290px minmax(0,1fr)", gap: 14 }}>
        <div className="col gap12">
          <div className="card" onDragOver={(e) => e.preventDefault()} onDrop={(e) => onDrop(e, null)}>
            <div className="card-h"><h3><Icon name="sparkles" size={16} />Backlog ide</h3><span className="cnt">{backlog.length}</span><div className="act"><Link href="/trends" className="linkbtn">+ dari tren</Link></div></div>
            <div className="card-b col" style={{ gap: 8, maxHeight: 560, overflowY: "auto" }}>
              {backlog.length === 0 && <div className="faint small">Kosong. Simpan peluang dari Trend Research atau tambah ide manual.</div>}
              {backlog.map((i) => <IdeaCard key={i.id} i={i} />)}
              {!editable && <LockHint text="Viewer tidak bisa memindahkan ide" />}
            </div>
          </div>
          <div className="card">
            <div className="card-h"><h3>Sebaran pilar minggu ini</h3></div>
            <div className="card-b col" style={{ gap: 10 }}>
              {PILLARS.map((p) => {
                const n = pillarCount[p.id] ?? 0;
                const pct = Math.round((n / totalWeek) * 100);
                const off = Math.abs(pct - p.target) > 15;
                return (
                  <div key={p.id}>
                    <div className="row between small"><span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: p.color }} /><b>{p.name}</b></span><span className={off ? "warn bold" : "faint"}>{n} · {pct}% <span className="faint">/ target {p.target}%</span></span></div>
                    <div className="bar mt4" style={{ position: "relative" }}><i style={{ width: `${pct}%`, background: p.color }} /><span style={{ position: "absolute", left: `${p.target}%`, top: -2, bottom: -2, width: 2, background: "var(--ink)", opacity: 0.35 }} /></div>
                  </div>
                );
              })}
              <p className="faint tiny">Garis = target pilar dari Brand Brief. Polia memberi tanda bila sebaran timpang.</p>
            </div>
          </div>
        </div>

        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-h" style={{ paddingBottom: 12 }}>
            <h3>{fmtDate(at(start, 12), { day: "numeric", month: "long" })} – {fmtDate(at(start + 6, 12), { day: "numeric", month: "long", year: "numeric" })}</h3>
            <span className="sub">{weekItems.length} posting · {planned.filter((i) => { const dd = dayDiff(i.plannedAt!); return dd >= start && dd < start + 7; }).length} ide terencana</span>
            <div className="act legend">
              {[["pending_approval", "Menunggu approval"], ["scheduled", "Terjadwal"], ["published", "Tayang"], ["failed", "Gagal"]].map(([k, l]) => <span key={k}><span className="dot" style={{ background: STATUS_COLOR[k] }} />{l}</span>)}
            </div>
          </div>
          <div className="cal">
            {days.map((d, i) => (
              <div key={`h${d}`} className={`cal-h ${d === 0 ? "today" : ""}`}><span>{DAY_NAMES[i]}{d === 0 ? " · hari ini" : ""}</span><b>{fmtDate(at(d, 12), { day: "numeric" })}</b></div>
            ))}
            {days.map((d, i) => {
              const items = calDrafts.filter((x) => ymdOf(x.scheduledAt!) === ymdOf(at(d, 12))).sort((a, b) => Date.parse(a.scheduledAt!) - Date.parse(b.scheduledAt!));
              const ideas = planned.filter((x) => ymdOf(x.plannedAt!) === ymdOf(at(d, 12)));
              return (
                <div key={d} className={`cal-d ${over === d ? "over" : ""} ${i >= 5 ? "weekend" : ""}`}
                  onDragOver={(e) => { e.preventDefault(); if (editable) setOver(d); }} onDragLeave={() => setOver(null)} onDrop={(e) => onDrop(e, d)}>
                  {items.map((x) => (
                    <div key={x.id} className="slot" style={{ borderLeftColor: STATUS_COLOR[x.status] ?? "#8E97AB", cursor: x.status === "published" || !editable ? "pointer" : "grab" }}
                      draggable={editable && x.status !== "published"} onDragStart={drag("draft", x.id)} onDragEnd={dragEnd} onClick={() => setDrawer(x.id)}>
                      <div className="m"><span className="row" style={{ gap: 2 }}>{x.variants.map((v, k) => <PlatformIcon key={k} platform={v.platform} size={13} />)}</span><span style={{ marginLeft: "auto" }}>{fmtTime(x.scheduledAt!)}</span></div>
                      <div className="t">{x.title}</div>
                      <div className="m"><span className="dot" style={{ background: pillarById(x.pillar).color, width: 6, height: 6 }} />{productById(x.productId)?.short ?? "Umum"}</div>
                      {x.status !== "scheduled" && <div style={{ marginTop: 5 }}><StatusBadge status={x.status} /></div>}
                    </div>
                  ))}
                  {ideas.map((x) => <IdeaCard key={x.id} i={x} compact />)}
                  {items.length === 0 && ideas.length === 0 && editable && <div className="faint tiny" style={{ textAlign: "center", marginTop: 30, opacity: 0.7 }}>Seret ide ke sini</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid g3">
        <div className="card">
          <div className="card-h"><h3><Icon name="users" size={16} />Persona & cakupan</h3></div>
          <div className="card-b col" style={{ gap: 10 }}>
            {PERSONAS.map((p) => (
              <div key={p.id} className="row" style={{ gap: 10 }}>
                <div className="grow"><b>{p.name}</b><div className="faint tiny">{p.platforms.join(" · ")}</div></div>
                <div style={{ width: 120 }} className="bar"><i style={{ width: `${p.share * 3}%` }} /></div>
                <span className="faint small" style={{ width: 34, textAlign: "right" }}>{p.share}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-h"><h3><Icon name="clock" size={16} />Jam terbaik (dari data akun)</h3></div>
          <div className="card-b">
            {[["linkedin", "Sel–Kam 07.30–09.00", "Plant manager sebelum rapat pagi"], ["instagram", "11.30–13.00", "Jam istirahat shift pagi"], ["tiktok", "19.00–21.30", "Setelah pulang kerja"], ["youtube", "Sab–Min 10.00", "Belajar di akhir pekan"]].map(([p, t, n]) => (
              <div key={p} className="li"><PlatformIcon platform={p} /><div className="grow"><span className="t">{t}</span><div className="s">{n}</div></div></div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-h"><h3><Icon name="info" size={16} />Cara kerja</h3></div>
          <div className="card-b col" style={{ gap: 8 }}>
            {["Ide masuk dari Trend Research (simpan jadi ide), saran AI, atau manual.", "Seret ke kalender untuk merencanakan, lalu “Buat draf”: AI membuat varian per platform dari data produk.", "Draf dikirim ke approver (web, WhatsApp, Telegram). Edit setelah approve = approval ulang.", "Saat jadwal tiba, worker menerbitkan; gagal 3× = notifikasi instan."].map((t, i) => (
              <div key={i} className="row" style={{ alignItems: "flex-start", gap: 10 }}><span className="badge violet">{i + 1}</span><span className="muted small">{t}</span></div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={!!idea} onClose={() => setIdea(null)} title={idea?.title ?? ""}
        footer={idea && (editable ? <>
          {idea.status === "planned" && <button className="btn" onClick={() => { s.planIdea(idea.id, null); setIdea(null); }}>Kembalikan ke backlog</button>}
          <button className="btn primary" onClick={() => { const d = s.draftFromIdea(idea.id); setIdea(null); if (d) setDrawer(d.id); }}><Icon name="sparkles" />Buat draf dengan AI</button>
        </> : <LockHint text="Viewer hanya bisa melihat" />)}>
        {idea && (
          <div className="col gap12">
            <div className="row wrap" style={{ gap: 6 }}>
              <span className="mchip"><span className="dot" style={{ background: pillarById(idea.pillar).color }} />{pillarById(idea.pillar).name}</span>
              {idea.productId && <span className="mchip">◆ {productById(idea.productId)?.name}</span>}
              {idea.clusterSlug && <span className="mchip"><Icon name="radar" size={12} />{clusterBySlug(idea.clusterSlug)?.name}</span>}
              {idea.score != null && <Score s={idea.score} />}
            </div>
            <div className="angle">{idea.angle}</div>
            <div className="row wrap" style={{ gap: 6 }}>{idea.platforms.map((p) => <span key={p} className="mchip">{p}</span>)}</div>
            {idea.plannedAt && <div className="faint small">Direncanakan {fmtDate(idea.plannedAt, { weekday: "long", day: "numeric", month: "long" })}</div>}
            <div className="note violet"><Icon name="info" size={15} /><span>AI hanya memakai fakta dari data produk dan input tim. Data yang tidak ada akan ditanyakan, bukan dikarang.</span></div>
          </div>
        )}
      </Modal>

      <Modal open={adding} onClose={() => setAdding(false)} title="Ide konten baru"
        footer={<><button className="btn" onClick={() => setAdding(false)}>Batal</button><button className="btn primary" disabled={!form.title.trim()} onClick={() => { s.addIdea({ title: form.title.trim(), angle: form.angle.trim() || form.title.trim(), productId: form.productId as Idea["productId"], pillar: form.pillar, platforms: form.platforms, origin: "manual" }); setAdding(false); setForm({ ...form, title: "", angle: "" }); }}>Tambah ke backlog</button></>}>
        <div className="col gap12">
          <div className="field"><label>Judul</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="mis. Tips memilih filter udara tekan" autoFocus /></div>
          <div className="field"><label>Angle / catatan</label><textarea className="textarea" value={form.angle} onChange={(e) => setForm({ ...form, angle: e.target.value })} placeholder="Sudut pandang konten, poin penting, CTA" /></div>
          <div className="grid g2">
            <div className="field"><label>Produk</label><select className="select" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>{PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div className="field"><label>Pilar</label><select className="select" value={form.pillar} onChange={(e) => setForm({ ...form, pillar: e.target.value })}>{PILLARS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          </div>
          <div className="field"><label>Platform</label>
            <div className="row wrap" style={{ gap: 6 }}>
              {PLATS.map((p) => {
                const on = form.platforms.includes(p);
                return <button key={p} type="button" className={`btn sm ${on ? "primary" : ""}`} onClick={() => setForm({ ...form, platforms: on ? form.platforms.filter((x) => x !== p) : [...form.platforms, p] })}>{p}</button>;
              })}
            </div>
          </div>
        </div>
      </Modal>

      <DraftDrawer id={drawer} onClose={() => setDrawer(null)} />
    </div>
  );
}
