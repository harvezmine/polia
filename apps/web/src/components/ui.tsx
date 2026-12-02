"use client";

import { useEffect, type ReactNode } from "react";
import { Icon, PlatformIcon } from "./Icon";
import { DEMO_USERS } from "@/lib/session";
import { STATUS_META, type DraftStatus } from "@/lib/mock/content";
import { PLATFORM_META, type Platform } from "@/lib/mock/connectors";
import { SENT_COLOR } from "@/lib/mock/trends";

export function Avatar({ id, size }: { id: string; size?: "sm" | "lg" }) {
  if (id === "ai") return <div className={`av ${size ?? ""}`} style={{ background: "linear-gradient(135deg,#5B4CF5,#2DD4BF)" }}>AI</div>;
  if (id === "system" || id === "n8n") return <div className={`av ${size ?? ""}`} style={{ background: id === "n8n" ? "#EA4B71" : "#475467" }}>{id === "n8n" ? "n8n" : "⚙"}</div>;
  const u = DEMO_USERS.find((x) => x.id === id);
  return <div className={`av ${size ?? ""}`} style={{ background: u?.color ?? "#8E97AB" }} title={u?.name}>{u?.initials ?? "?"}</div>;
}

export const userName = (id: string) => (id === "ai" ? "Polia AI" : id === "system" ? "Sistem" : id === "n8n" ? "n8n" : DEMO_USERS.find((u) => u.id === id)?.name ?? id);

export function StatusBadge({ status }: { status: DraftStatus }) {
  const m = STATUS_META[status];
  return <span className={`badge ${m.tone}`}><span className="dot" />{m.label}</span>;
}

export function Plat({ platform, label }: { platform: Platform | string; label?: string }) {
  const meta = PLATFORM_META[platform as Platform];
  return <span className="plat"><PlatformIcon platform={platform} />{label ?? meta?.name ?? platform}</span>;
}

export function Score({ s }: { s: number }) {
  return <span className={`score ${s >= 75 ? "s-hi" : s >= 50 ? "s-md" : "s-lo"}`}>{s}</span>;
}

export function Spark({ data, color = "var(--accent)", height = 28, fill = true }: { data: number[]; color?: string; height?: number; fill?: boolean }) {
  const w = 120;
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, height - 3 - ((v - min) / (max - min || 1)) * (height - 6)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" style={{ height }} aria-hidden>
      {fill && <path d={`${d} L${w} ${height} L0 ${height}Z`} fill={color} opacity={0.08} />}
      <path d={d} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Kpi({ label, value, delta, tone = "up", spark, color, icon, live }: { label: string; value: ReactNode; delta?: string; tone?: "up" | "bad" | "flat"; spark?: number[]; color?: string; icon?: string; live?: boolean }) {
  return (
    <div className="kpi">
      <div className="l">{live && <span className="livedot" />}{icon && <Icon name={icon} size={15} />}{label}</div>
      <div className="v">{value}{delta && <span className={`d ${tone === "bad" ? "bad" : tone === "flat" ? "flat" : ""}`}>{delta}</span>}</div>
      {spark && <Spark data={spark} color={color} />}
    </div>
  );
}

export function SentBar({ sent }: { sent: [number, number, number] }) {
  return (
    <>
      <div className="sbar">
        <i style={{ width: `${sent[0]}%`, background: SENT_COLOR["1"] }} />
        <i style={{ width: `${sent[1]}%`, background: SENT_COLOR["0"] }} />
        <i style={{ width: `${sent[2]}%`, background: SENT_COLOR["-1"] }} />
      </div>
      <div className="slegend">
        <span><span className="dot" style={{ background: SENT_COLOR["1"] }} /> Positif <b>{sent[0]}%</b></span>
        <span><span className="dot" style={{ background: SENT_COLOR["0"] }} /> Netral <b>{sent[1]}%</b></span>
        <span><span className="dot" style={{ background: SENT_COLOR["-1"] }} /> Negatif <b>{sent[2]}%</b></span>
      </div>
    </>
  );
}

export function Drawer({ open, onClose, title, sub, children, footer, wide }: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className={`drawer ${wide ? "wide" : ""}`} role="dialog" aria-modal="true">
        <div className="drawer-h">
          <div className="grow">{sub && <div className="eyebrow" style={{ marginBottom: 6 }}>{sub}</div>}<h2>{title}</h2></div>
          <button className="iconbtn" onClick={onClose} aria-label="Tutup"><Icon name="x" /></button>
        </div>
        <div className="drawer-b">{children}</div>
        {footer && <div className="drawer-f">{footer}</div>}
      </aside>
    </>
  );
}

export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="modal" role="dialog" aria-modal="true">
        <div className="drawer-h"><h2 className="grow" style={{ fontSize: 16 }}>{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Tutup"><Icon name="x" /></button></div>
        <div className="drawer-b">{children}</div>
        {footer && <div className="drawer-f">{footer}</div>}
      </div>
    </>
  );
}

export function LockHint({ text }: { text: string }) {
  return <div className="lockhint"><Icon name="lock" size={13} />{text}</div>;
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="empty"><b>{title}</b>{children}</div>;
}

export function Section({ title, sub, act, children, pad = true }: { title: ReactNode; sub?: ReactNode; act?: ReactNode; children: ReactNode; pad?: boolean }) {
  return (
    <div className="card">
      <div className="card-h"><h3>{title}</h3>{sub && <span className="sub">{sub}</span>}{act && <div className="act">{act}</div>}</div>
      <div className={pad ? "card-b" : ""} style={pad ? undefined : { paddingTop: 10 }}>{children}</div>
    </div>
  );
}

/** Teks draf dengan placeholder [..?] disorot (aturan no-fabrication). */
export function DraftText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\?\])/g);
  return <>{parts.map((p, i) => (/^\[[^\]]+\?\]$/.test(p) ? <span key={i} className="ph-fill" title="Data belum ada di input: AI tidak menebak">{p}</span> : <span key={i}>{p}</span>))}</>;
}
