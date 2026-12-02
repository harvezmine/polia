"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { STATUS_META, type Draft, type DraftStatus } from "@/lib/mock/content";
import { productById } from "@/lib/mock/brand";
import { APPROVER_RULES } from "@/lib/mock/ops";
import { fmtWhen } from "@/lib/time";
import { Icon, PlatformIcon } from "../Icon";
import { Avatar, Kpi, StatusBadge, userName, DraftText, LockHint } from "../ui";
import { DraftDrawer } from "../DraftDrawer";

type Filter = "all" | "pending" | "scheduled" | "published" | "failed" | "other";
const FILTERS: { k: Filter; label: string; match: (s: DraftStatus) => boolean }[] = [
  { k: "all", label: "Semua", match: () => true },
  { k: "pending", label: "Menunggu", match: (s) => s === "pending_approval" || s === "needs_clarification" || s === "drafting" },
  { k: "scheduled", label: "Terjadwal", match: (s) => s === "scheduled" || s === "approved" || s === "publishing" },
  { k: "published", label: "Tayang", match: (s) => s === "published" },
  { k: "failed", label: "Gagal", match: (s) => s === "failed" },
  { k: "other", label: "Dibatalkan", match: (s) => s === "cancelled" || s === "expired" },
];

export function PublishingClient({ openId }: { openId: string | null }) {
  const s = useDemo();
  const [drawer, setDrawer] = useState<string | null>(openId);
  const [tab, setTab] = useState<"inbox" | "queue">("inbox");
  const [f, setF] = useState<Filter>("all");
  const [pf, setPf] = useState("all");
  const [q, setQ] = useState("");

  const mine = s.drafts.filter((d) => d.status === "pending_approval" && s.canApprove(d).ok);
  const others = s.drafts.filter((d) => (d.status === "pending_approval" && !s.canApprove(d).ok) || d.status === "needs_clarification");
  const count = (fn: (st: DraftStatus) => boolean) => s.drafts.filter((d) => fn(d.status)).length;

  const rows = useMemo(() => s.drafts
    .filter((d) => FILTERS.find((x) => x.k === f)!.match(d.status))
    .filter((d) => pf === "all" || d.variants.some((v) => v.platform === pf))
    .filter((d) => !q || d.title.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Date.parse(b.scheduledAt ?? b.createdAt) - Date.parse(a.scheduledAt ?? a.createdAt)), [s.drafts, f, pf, q]);

  const InboxCard = ({ d }: { d: Draft }) => {
    const v = d.variants[0];
    const chk = s.canApprove(d);
    return (
      <div className="card" style={{ display: "flex", flexDirection: "column" }}>
        <div className="card-h" style={{ alignItems: "flex-start" }}>
          <div className="grow">
            <div className="row" style={{ gap: 4 }}>{d.variants.map((x, i) => <PlatformIcon key={i} platform={x.platform} size={16} />)}<span className="faint tiny" style={{ marginLeft: 6 }}>{d.variants.map((x) => s.account(x.accountId).name).filter((x, i, a) => a.indexOf(x) === i).join(" · ")}</span></div>
            <h3 style={{ marginTop: 8, fontSize: 15, lineHeight: 1.3 }}>{d.title}</h3>
          </div>
          <StatusBadge status={d.status} />
        </div>
        <div className="card-b" style={{ flex: 1 }}>
          <div className="muted small" style={{ display: "-webkit-box", WebkitLineClamp: 5, WebkitBoxOrient: "vertical", overflow: "hidden", whiteSpace: "pre-wrap", lineHeight: 1.55 }}><DraftText text={v.body} /></div>
          {d.flags?.map((x, i) => <div key={i} className="risk mt8" style={{ marginBottom: 0 }}><Icon name="warn" size={14} /><span>{x}</span></div>)}
          {d.status === "needs_clarification" && d.clarifications && <div className="note mt8"><Icon name="info" size={14} /><span>AI menunggu {d.clarifications.length} jawaban sebelum draf bisa di-approve.</span></div>}
          <div className="row mt12" style={{ gap: 8 }}>
            <Avatar id={d.authorId} size="sm" /><span className="small"><b>{userName(d.authorId)}</b> <span className="faint">lewat {d.channel === "web" ? "web" : d.channel === "whatsapp" ? "WhatsApp" : "Telegram"} · {fmtWhen(d.createdAt)}</span></span>
          </div>
          {d.scheduledAt && <div className="faint small mt4"><Icon name="clock" size={12} /> Jadwal {fmtWhen(d.scheduledAt)}</div>}
        </div>
        <div className="drawer-f" style={{ borderRadius: "0 0 18px 18px" }}>
          <button className="btn" onClick={() => setDrawer(d.id)}><Icon name="eye" />Buka</button>
          {d.status === "pending_approval" && (chk.ok
            ? <button className="btn lime" onClick={() => s.approve(d.id)}><Icon name="check" />Approve</button>
            : <span className="lockhint" title={chk.reason}><Icon name="lock" size={13} />{d.variants.some((x) => s.account(x.accountId).ownerType === "person") ? "Hanya pemilik profil" : "Butuh Approver"}</span>)}
        </div>
      </div>
    );
  };

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>Publishing</h1>
          <p>Approval inbox, antrian terbit, dan status semua posting. Approve di sini sama dengan approve dari tombol WhatsApp/Telegram.</p>
        </div>
      </div>

      <div className="grid g4">
        <Kpi icon="send" label="Menunggu approval" value={count((x) => x === "pending_approval")} delta={mine.length ? `${mine.length} untukmu` : undefined} tone="flat" />
        <Kpi icon="calendar" label="Terjadwal" value={count((x) => x === "scheduled" || x === "approved")} tone="flat" />
        <Kpi icon="check" label="Tayang (14 hari)" value={count((x) => x === "published")} delta="+3 vs periode lalu" />
        <Kpi icon="warn" label="Gagal terbit" value={count((x) => x === "failed")} delta={count((x) => x === "failed") ? "perlu tindakan" : "aman"} tone={count((x) => x === "failed") ? "bad" : "up"} />
      </div>

      <div className="tabs">
        <button className={`tab ${tab === "inbox" ? "on" : ""}`} onClick={() => setTab("inbox")}>Approval inbox <span className="cnt">{mine.length}</span></button>
        <button className={`tab ${tab === "queue" ? "on" : ""}`} onClick={() => setTab("queue")}>Antrian & status <span className="cnt">{s.drafts.length}</span></button>
      </div>

      {tab === "inbox" && (
        <div className="grid g-side">
          <div className="col gap16">
            <div>
              <div className="eyebrow" style={{ marginBottom: 10 }}>Menunggu keputusanmu · {mine.length}</div>
              {mine.length === 0 ? (
                <div className="card pad"><div className="empty" style={{ padding: 20 }}><b>{s.user.role === "contributor" || s.user.role === "viewer" ? "Role kamu tidak menyetujui posting" : "Tidak ada yang menunggu 🎉"}</b>{s.user.role === "contributor" ? "Draf buatanmu dikirim ke Approver. Statusnya bisa dipantau di tab Antrian." : "Coba ganti role ke Pak Budi untuk melihat draf profil pribadinya."}</div></div>
              ) : <div className="grid g2">{mine.map((d) => <InboxCard key={d.id} d={d} />)}</div>}
            </div>
            {others.length > 0 && (
              <div>
                <div className="eyebrow" style={{ marginBottom: 10 }}>Menunggu orang lain atau data tambahan · {others.length}</div>
                <div className="grid g2">{others.map((d) => <InboxCard key={d.id} d={d} />)}</div>
              </div>
            )}
          </div>
          <div className="col gap16">
            <div className="card">
              <div className="card-h"><h3><Icon name="shield" size={16} />Aturan approval</h3></div>
              <div className="card-b">
                {APPROVER_RULES.map((r) => (
                  <div key={r.account} className="li">
                    <div className="grow"><span className="t">{r.account}</span><div className="s">{r.personal ? "Hanya pemilik profil" : r.mode === "all" ? "Semua harus setuju" : "Siapa pun duluan"}</div></div>
                    <div className="avstack">{r.approvers.map((a) => <Avatar key={a} id={a} size="sm" />)}</div>
                  </div>
                ))}
                <p className="faint tiny mt8">Satu penolakan langsung membatalkan. Edit setelah approve memicu approval ulang. Tidak ada posting yang tayang tanpa approval.</p>
              </div>
            </div>
            <div className="card">
              <div className="card-h"><h3><Icon name="chat" size={16} />Approve dari chat</h3></div>
              <div className="card-b">
                <div style={{ background: "#0B141A", borderRadius: 14, padding: 12 }}>
                  <div style={{ background: "#202C33", color: "#E9EDEF", borderRadius: 10, padding: "9px 11px", fontSize: 12, lineHeight: 1.5 }}>
                    <b>📝 Draf LinkedIn · Company Page</b><br />“3 tanda sistem udara tekan pabrikmu boros listrik”<br /><span style={{ color: "#8696A0" }}>Jadwal: besok 09.00 · oleh Sari</span>
                  </div>
                  <div className="row mt8" style={{ gap: 6 }}>
                    {["✅ Approve", "✏️ Edit", "❌ Batal"].map((b) => <span key={b} style={{ flex: 1, textAlign: "center", background: "#202C33", color: "#53BDEB", borderRadius: 8, padding: "7px 0", fontSize: 12, fontWeight: 600 }}>{b}</span>)}
                  </div>
                </div>
                <p className="faint tiny mt8">Draf dan tombol dikirim dalam satu pesan. Payload tombol ditandatangani (draft_id + versi), jadi tombol untuk versi lama ditolak.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "queue" && (
        <div className="card" style={{ overflow: "hidden" }}>
          <div className="card-h" style={{ flexWrap: "wrap", paddingBottom: 14 }}>
            <div className="seg">{FILTERS.map((x) => <button key={x.k} className={f === x.k ? "on" : ""} onClick={() => setF(x.k)}>{x.label} <span className="faint">{count(x.match)}</span></button>)}</div>
            <div className="act">
              <select className="select" style={{ width: 160, padding: "6px 10px" }} value={pf} onChange={(e) => setPf(e.target.value)} aria-label="Filter platform">
                <option value="all">Semua platform</option>
                {["linkedin", "instagram", "tiktok", "youtube", "facebook"].map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
              </select>
              <input className="input" style={{ width: 200, padding: "6px 10px" }} placeholder="Cari judul…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <table className="tbl">
            <thead><tr><th>Konten</th><th>Platform & akun</th><th>Status</th><th>Jadwal / tayang</th><th>Pembuat</th><th>Approval</th><th className="num">Versi</th><th /></tr></thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="click" onClick={() => setDrawer(d.id)}>
                  <td style={{ maxWidth: 320 }}><b className="ellipsis" style={{ display: "block" }}>{d.title}</b><span className="faint tiny">{productById(d.productId)?.short ?? "Umum"} · {d.origin === "trend" ? "dari tren" : d.origin === "chat" ? "dari chat" : "manual"}</span></td>
                  <td><div className="col" style={{ gap: 3 }}>{d.variants.map((v, i) => <span key={i} className="plat small"><PlatformIcon platform={v.platform} size={14} />{s.account(v.accountId).name}</span>)}</div></td>
                  <td><StatusBadge status={d.status} />{d.status === "failed" && <div className="neg tiny mt4">{d.attempts}× percobaan</div>}</td>
                  <td className="small" style={{ whiteSpace: "nowrap" }}>{d.publishedAt ? fmtWhen(d.publishedAt) : d.scheduledAt ? fmtWhen(d.scheduledAt) : <span className="faint">—</span>}</td>
                  <td><span className="row small" style={{ gap: 6 }}><Avatar id={d.authorId} size="sm" />{userName(d.authorId).replace("Pak ", "").split(" ")[0]}</span></td>
                  <td>{d.approvals.length ? <span className="row small" style={{ gap: 6 }}><Avatar id={d.approvals[d.approvals.length - 1].userId} size="sm" />{d.approvals[d.approvals.length - 1].decision === "approve" ? "✓" : d.approvals[d.approvals.length - 1].decision === "reject" ? "✕" : "✎"} via {d.approvals[d.approvals.length - 1].channel === "web" ? "web" : d.approvals[d.approvals.length - 1].channel === "whatsapp" ? "WA" : "TG"}</span> : <span className="faint small">—</span>}</td>
                  <td className="num faint">v{d.version}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    {d.status === "failed" ? <button className="btn xs" onClick={() => s.retry(d.id)}><Icon name="refresh" size={12} />Coba lagi</button>
                      : d.status === "pending_approval" && s.canApprove(d).ok ? <button className="btn xs lime" onClick={() => s.approve(d.id)}><Icon name="check" size={12} />Approve</button> : null}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={8}><div className="empty">Tidak ada posting dengan filter ini.</div></td></tr>}
            </tbody>
          </table>
          <div className="row" style={{ padding: "10px 16px", borderTop: "1px solid var(--line)" }}>
            <span className="faint tiny">{Object.entries(STATUS_META).map(([k, m]) => `${m.label}: ${count((x) => x === k)}`).filter((x) => !x.endsWith(": 0")).join(" · ")}</span>
            {s.user.role === "viewer" && <span style={{ marginLeft: "auto" }}><LockHint text="Viewer hanya bisa melihat" /></span>}
          </div>
        </div>
      )}

      <DraftDrawer id={drawer} onClose={() => setDrawer(null)} />
    </div>
  );
}
