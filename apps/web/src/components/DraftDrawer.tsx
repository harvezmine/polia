"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { Drawer, StatusBadge, Avatar, userName, Plat, LockHint } from "./ui";
import { PostPreview } from "./PostPreview";
import { Icon } from "./Icon";
import { productById, pillarById } from "@/lib/mock/brand";
import { clusterBySlug } from "@/lib/mock/trends";
import { fmtDateTime, fmtNum, fmtWhen } from "@/lib/time";
import { can } from "@/lib/session";
import { APPROVER_RULES } from "@/lib/mock/ops";

const CH: Record<string, string> = { whatsapp: "WhatsApp", telegram: "Telegram", web: "web" };

export function DraftDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const s = useDemo();
  const d = s.drafts.find((x) => x.id === id) ?? null;
  const [tab, setTab] = useState(0);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const [noteMode, setNoteMode] = useState<null | "reject" | "edit">(null);
  const [note, setNote] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    // reset panel saat draf berganti
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTab(0); setEditing(false); setNoteMode(null); setNote(""); setAnswers([]);
  }, [id]);

  if (!d) return null;
  const v = d.variants[Math.min(tab, d.variants.length - 1)];
  const acc = s.account(v.accountId);
  const product = productById(d.productId);
  const cluster = d.clusterSlug ? clusterBySlug(d.clusterSlug) : null;
  const chk = s.canApprove(d);
  const personal = d.variants.map((x) => s.account(x.accountId)).find((a) => a.ownerType === "person");
  const rule = personal ? APPROVER_RULES.find((r) => r.personal) : APPROVER_RULES.find((r) => r.account.toLowerCase().includes(acc.platform === "linkedin" ? "company" : acc.platform));
  const mayEdit = can.createDraft(s.user.role);

  const footer = (() => {
    if (noteMode) {
      return (
        <div className="col grow" style={{ gap: 8 }}>
          <textarea className="textarea" style={{ minHeight: 70 }} autoFocus placeholder={noteMode === "reject" ? "Alasan menolak (dikirim ke pembuat draf)" : "Apa yang perlu diubah?"} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn" onClick={() => setNoteMode(null)}>Batal</button>
            <button className={`btn ${noteMode === "reject" ? "danger solid" : "primary"}`} onClick={() => { (noteMode === "reject" ? s.reject : s.requestChanges)(d.id, note); setNoteMode(null); }}>
              {noteMode === "reject" ? "Tolak draf" : "Kirim permintaan revisi"}
            </button>
          </div>
        </div>
      );
    }
    if (d.status === "pending_approval") {
      return chk.ok ? (
        <>
          <button className="btn danger" onClick={() => setNoteMode("reject")}><Icon name="x" />Tolak</button>
          <button className="btn" onClick={() => setNoteMode("edit")}><Icon name="edit" />Minta revisi</button>
          <button className="btn lime" onClick={() => s.approve(d.id)}><Icon name="check" />Approve{d.scheduledAt && Date.parse(d.scheduledAt) > now ? " & jadwalkan" : " & terbitkan"}</button>
        </>
      ) : <LockHint text={chk.reason} />;
    }
    if (d.status === "drafting") return mayEdit ? <button className="btn primary" onClick={() => s.submit(d.id)}><Icon name="send" />Kirim untuk approval</button> : <LockHint text="Viewer hanya bisa melihat" />;
    if (d.status === "failed") return (
      <>
        <Link className="btn" href="/connectors"><Icon name="plug" />Buka Konektor</Link>
        <button className="btn primary" onClick={() => s.retry(d.id)}><Icon name="refresh" />Coba terbit ulang</button>
      </>
    );
    if (d.status === "published") return <button className="btn" onClick={() => s.toast("Demo: link posting asli tidak tersedia", "info")}><Icon name="ext" />Lihat posting</button>;
    return null;
  })();

  return (
    <Drawer open={!!d} onClose={onClose} wide title={d.title}
      sub={<><StatusBadge status={d.status} /> <span>v{d.version}</span>{d.scheduledAt && <span>· {d.status === "published" ? "tayang" : "jadwal"} {fmtWhen(d.publishedAt ?? d.scheduledAt)}</span>}</>}
      footer={footer}>
      <div className="row wrap" style={{ gap: 6 }}>
        {product && <span className="mchip"><span className="dot" style={{ background: product.color }} />{product.name}</span>}
        <span className="mchip"><span className="dot" style={{ background: pillarById(d.pillar).color }} />{pillarById(d.pillar).name}</span>
        {cluster && <span className="mchip"><Icon name="radar" size={12} />Dari tren: {cluster.name}</span>}
        <span className="mchip"><Icon name={d.channel === "web" ? "globe" : "chat"} size={12} />Dibuat lewat {CH[d.channel]} oleh {userName(d.authorId)}</span>
      </div>

      {d.flags && d.flags.length > 0 && <div className="mt12">{d.flags.map((f, i) => <div key={i} className="risk"><Icon name="warn" size={15} /><span>{f}</span></div>)}</div>}

      {d.status === "failed" && d.error && (
        <div className="risk mt12" style={{ background: "var(--neg-soft)", borderColor: "transparent", color: "var(--neg)" }}>
          <Icon name="warn" size={15} /><span><b>Gagal setelah {d.attempts ?? 3}× percobaan.</b> {d.error}</span>
        </div>
      )}

      {d.status === "needs_clarification" && d.clarifications && d.clarifications.length > 0 && (
        <div className="card pad mt12" style={{ borderColor: "var(--warn)", boxShadow: "none" }}>
          <div className="eyebrow"><span className="ai">✦ AI</span>Butuh data sebelum lanjut</div>
          <p className="muted mt8">Data ini tidak ada di input maupun data produk, jadi Polia bertanya dulu, bukan mengarang. Di WhatsApp, pertanyaan ini dikirim dalam satu pesan.</p>
          {d.clarifications.map((q, i) => (
            <div key={i} className="field mt12">
              <label>{i + 1}. {q}</label>
              <input className="input" value={answers[i] ?? ""} onChange={(e) => { const a = [...answers]; a[i] = e.target.value; setAnswers(a); }} placeholder="Jawaban…" disabled={!mayEdit} />
            </div>
          ))}
          <div className="row mt12" style={{ justifyContent: "flex-end" }}>
            {mayEdit ? <button className="btn primary" disabled={answers.filter(Boolean).length === 0} onClick={() => s.answerClarifications(d.id, answers)}><Icon name="sparkles" />Lengkapi draf</button> : <LockHint text="Viewer hanya bisa melihat" />}
          </div>
        </div>
      )}

      {d.variants.length > 1 && (
        <div className="tabs mt16">
          {d.variants.map((x, i) => (
            <button key={i} className={`tab ${i === tab ? "on" : ""}`} onClick={() => { setTab(i); setEditing(false); }}><Plat platform={x.platform} /></button>
          ))}
        </div>
      )}

      <div className="mt16">
        {editing ? (
          <div className="col">
            <textarea className="textarea" style={{ minHeight: 260 }} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="row between">
              <span className="faint small">{text.length} karakter{(d.status === "scheduled" || d.status === "approved") && " · menyimpan akan meminta approval ulang"}</span>
              <div className="row"><button className="btn" onClick={() => setEditing(false)}>Batal</button><button className="btn primary" onClick={() => { s.editVariant(d.id, tab, text); setEditing(false); }}>Simpan</button></div>
            </div>
          </div>
        ) : (
          <>
            <PostPreview v={v} account={acc} />
            {mayEdit && !["published", "cancelled", "publishing"].includes(d.status) && (
              <div className="row mt8" style={{ justifyContent: "flex-end" }}>
                <button className="btn sm" onClick={() => { setText(v.body); setEditing(true); }}><Icon name="edit" />Edit teks {v.platform}</button>
              </div>
            )}
          </>
        )}
      </div>

      {d.metrics && (
        <div className="sec">
          <h4>Performa</h4>
          <div className="grid g4">
            {[["Impresi", d.metrics.impressions], ["Reach", d.metrics.reach], ["Reaksi", d.metrics.reactions], ["Komentar", d.metrics.comments]].map(([l, n]) => (
              <div key={l as string} className="kpi" style={{ padding: 10, boxShadow: "none" }}><div className="l small">{l}</div><div className="v" style={{ fontSize: 18 }}>{fmtNum(n as number)}</div></div>
            ))}
          </div>
          {d.metrics.impressions === 0 && <p className="faint small mt8">Baru tayang. Metrik ditarik H+1, H+3, dan H+7.</p>}
        </div>
      )}

      <div className="sec">
        <h4><Icon name="shield" size={13} />Aturan approval</h4>
        <div className="row" style={{ gap: 10 }}>
          <div className="avstack">{(rule?.approvers ?? ["rina", "budi"]).map((a) => <Avatar key={a} id={a} size="sm" />)}</div>
          <span className="muted small">
            {personal ? `Profil pribadi: hanya ${personal.name} yang bisa approve.` : `${(rule?.approvers ?? []).map(userName).join(" atau ")} · ${rule?.mode === "all" ? "semua harus setuju" : "siapa pun duluan"}`}
          </span>
        </div>
      </div>

      <div className="sec">
        <h4><Icon name="history" size={13} />Riwayat</h4>
        <div className="tl">
          {[...d.history.map((h) => ({ at: h.at, who: h.by, t: `v${h.version} · ${h.note}`, cls: "" })),
            ...d.approvals.map((a) => ({ at: a.at, who: a.userId, t: `${a.decision === "approve" ? "Approve" : a.decision === "reject" ? "Menolak" : "Minta revisi"} lewat ${CH[a.channel]}${a.note ? `: “${a.note}”` : ""}`, cls: a.decision === "approve" ? "ok" : a.decision === "reject" ? "fail" : "wait" })),
            ...(d.publishedAt ? [{ at: d.publishedAt, who: "system", t: "Tayang", cls: "ok" }] : []),
          ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((e, i) => (
            <div key={i} className={`tl-i ${e.cls}`}>
              <div className="row" style={{ gap: 8 }}><Avatar id={e.who} size="sm" /><span className="t">{userName(e.who)}</span><span className="s">{fmtDateTime(e.at)}</span></div>
              <div className="muted small mt4">{e.t}</div>
            </div>
          ))}
        </div>
      </div>
    </Drawer>
  );
}
