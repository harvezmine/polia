"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { ACTION_LABEL } from "@/lib/mock/ops";
import { fmtDateTime } from "@/lib/time";
import { Icon, PlatformIcon } from "../Icon";
import { Avatar, userName } from "../ui";

const CH_ICON: Record<string, string> = { whatsapp: "whatsapp", telegram: "telegram" };

export function AuditClient() {
  const s = useDemo();
  const [actor, setActor] = useState("all");
  const [kind, setKind] = useState("all");
  const [q, setQ] = useState("");

  const actors = useMemo(() => Array.from(new Set(s.audit.map((a) => a.actor))), [s.audit]);
  const kinds = useMemo(() => Array.from(new Set(s.audit.map((a) => a.action.split(".")[0]))), [s.audit]);
  const rows = s.audit
    .filter((a) => actor === "all" || a.actor === actor)
    .filter((a) => kind === "all" || a.action.startsWith(kind + "."))
    .filter((a) => !q || `${a.detail} ${a.entity}`.toLowerCase().includes(q.toLowerCase()));

  const exportCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = ["waktu,aktor,aksi,entitas,kanal,detail", ...rows.map((a) => [a.at, userName(a.actor), a.action, a.entity, a.channel ?? "", a.detail].map(esc).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const el = document.createElement("a");
    el.href = url; el.download = "polia-audit-log.csv"; el.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Audit Log</h1><p>Setiap transisi draf, approval, publish, dan perubahan pengaturan tercatat (append-only), dari web maupun chat.</p></div>
        <div className="tools"><button className="btn" onClick={exportCsv}><Icon name="upload" style={{ transform: "rotate(180deg)" }} />Ekspor CSV</button></div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div className="card-h" style={{ paddingBottom: 14, flexWrap: "wrap" }}>
          <select className="select" style={{ width: 190, padding: "6px 10px" }} value={actor} onChange={(e) => setActor(e.target.value)} aria-label="Filter aktor">
            <option value="all">Semua aktor</option>
            {actors.map((a) => <option key={a} value={a}>{userName(a)}</option>)}
          </select>
          <select className="select" style={{ width: 170, padding: "6px 10px" }} value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Filter jenis">
            <option value="all">Semua jenis</option>
            {kinds.map((k) => <option key={k} value={k}>{({ draft: "Draf & approval", publish: "Publish", radar: "Radar n8n", rules: "Aturan", product: "Produk & brand", account: "Akun sosmed", idea: "Ide & tren", calendar: "Kalender", settings: "Pengaturan", member: "Anggota" } as Record<string, string>)[k] ?? k}</option>)}
          </select>
          <input className="input" style={{ width: 240, padding: "6px 10px" }} placeholder="Cari detail…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="act faint small">{rows.length} entri</div>
        </div>
        <table className="tbl">
          <thead><tr><th>Waktu</th><th>Aktor</th><th>Aksi</th><th>Detail</th><th>Entitas</th><th>Kanal</th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td className="small faint" style={{ whiteSpace: "nowrap" }}>{fmtDateTime(a.at)}</td>
                <td><span className="row small" style={{ gap: 8 }}><Avatar id={a.actor} size="sm" />{userName(a.actor)}</span></td>
                <td><span className={`badge ${a.action.includes("fail") || a.action.includes("reject") ? "red" : a.action.includes("approve") || a.action.endsWith(".ok") ? "green" : "gray"}`}>{ACTION_LABEL[a.action] ?? a.action}</span></td>
                <td className="small" style={{ maxWidth: 460 }}>{a.detail}</td>
                <td className="mono faint">{a.entity}</td>
                <td>{a.channel && CH_ICON[a.channel] ? <span className="plat small"><PlatformIcon platform={CH_ICON[a.channel]} size={14} />{a.channel === "whatsapp" ? "WhatsApp" : "Telegram"}</span> : <span className="faint small">{a.channel === "system" ? "sistem" : "web"}</span>}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6}><div className="empty">Tidak ada entri dengan filter ini.</div></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
