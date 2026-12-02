"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../Icon";
import { useDemo } from "@/lib/demo/store";
import { DEMO_USERS, ROLE_LABEL } from "@/lib/session";
import { clearDemoUser, setDemoUser } from "@/lib/demo/cookie";
import { INBOX } from "@/lib/mock/ops";
import { ORG, PRODUCTS } from "@/lib/mock/brand";
import { CLUSTERS } from "@/lib/mock/trends";
import { fmtWhen } from "@/lib/time";

const NAV = [
  { href: "/", label: "Beranda", icon: "home" },
  { grp: "Strategi" },
  { href: "/trends", label: "Trend Research", icon: "radar", live: true },
  { href: "/planning", label: "Content Planning", icon: "calendar" },
  { grp: "Eksekusi" },
  { href: "/publishing", label: "Publishing", icon: "send", badge: "approvals" },
  { href: "/analytics", label: "Analytics", icon: "chart" },
  { grp: "Data" },
  { href: "/products", label: "Produk & Brand", icon: "box" },
  { href: "/connectors", label: "Konektor", icon: "plug", badge: "connectors" },
  { href: "/automation", label: "Automation", icon: "flow" },
  { grp: "Lainnya" },
  { href: "/audit", label: "Audit Log", icon: "list" },
  { href: "/settings", label: "Settings", icon: "settings" },
] as const;

const CRUMB: Record<string, [string, string]> = {
  "/": ["", "Beranda"], "/trends": ["Strategi", "Trend Research"], "/planning": ["Strategi", "Content Planning"],
  "/publishing": ["Eksekusi", "Publishing"], "/analytics": ["Eksekusi", "Analytics"], "/products": ["Data", "Produk & Brand"],
  "/connectors": ["Data", "Konektor"], "/automation": ["Data", "Automation"], "/audit": ["Lainnya", "Audit Log"], "/settings": ["Lainnya", "Settings"],
};

function useClickAway<T extends HTMLElement>(open: boolean, close: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [open, close]);
  return ref;
}

function Search() {
  const { drafts } = useDemo();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useClickAway<HTMLDivElement>(open, () => setOpen(false));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); inputRef.current?.focus(); setOpen(true); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const r: { label: string; sub: string; href: string; icon: string }[] = [];
    NAV.forEach((n) => { if ("href" in n && n.label.toLowerCase().includes(s)) r.push({ label: n.label, sub: "Halaman", href: n.href, icon: n.icon }); });
    CLUSTERS.forEach((c) => { if (c.name.toLowerCase().includes(s)) r.push({ label: c.name, sub: "Klaster tren", href: `/trends?cluster=${c.id}`, icon: "radar" }); });
    PRODUCTS.forEach((p) => { if (p.name.toLowerCase().includes(s)) r.push({ label: p.name, sub: "Produk", href: `/products?p=${p.id}`, icon: "box" }); });
    drafts.forEach((d) => { if (d.title.toLowerCase().includes(s)) r.push({ label: d.title, sub: "Draf", href: `/publishing?d=${d.id}`, icon: "doc" }); });
    return r.slice(0, 8);
  }, [q, drafts]);

  return (
    <div ref={ref} style={{ position: "relative", marginLeft: "auto" }}>
      <div className="search">
        <Icon name="search" size={15} />
        <input ref={inputRef} placeholder="Cari tren, produk, draf…" value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { router.push(results[0].href); setOpen(false); setQ(""); } }} aria-label="Cari" />
        <kbd>⌘K</kbd>
      </div>
      {open && results.length > 0 && (
        <div className="menu" style={{ left: 0, right: "auto", width: 340 }}>
          {results.map((r, i) => (
            <button key={i} className="menu-i" onClick={() => { router.push(r.href); setOpen(false); setQ(""); }}>
              <Icon name={r.icon} size={15} />
              <span className="grow ellipsis">{r.label}</span>
              <span className="faint tiny">{r.sub}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const ref = useClickAway<HTMLDivElement>(open, () => setOpen(false));
  const icon: Record<string, [string, string]> = { approval: ["send", "var(--accent)"], fail: ["warn", "var(--neg)"], idea: ["sparkles", "#84cc16"], warn: ["clock", "var(--warn)"] };
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button className="iconbtn" onClick={() => setOpen((o) => !o)} aria-label="Notifikasi"><Icon name="bell" /><span className="badge" /></button>
      {open && (
        <div className="menu" style={{ width: 340 }}>
          <div className="menu-h">Notifikasi</div>
          {INBOX.map((n) => (
            <Link key={n.id} href={n.href} className="menu-i" onClick={() => setOpen(false)}>
              <span style={{ color: icon[n.kind][1] }}><Icon name={icon[n.kind][0]} size={16} /></span>
              <span className="grow"><span style={{ fontWeight: 600 }}>{n.title}</span><br /><span className="faint tiny">{fmtWhen(n.at)}</span></span>
            </Link>
          ))}
          <div className="menu-sep" />
          <div className="faint tiny" style={{ padding: "4px 10px 6px" }}>Notifikasi yang sama juga dikirim lewat WhatsApp/Telegram sesuai preferensi di Settings.</div>
        </div>
      )}
    </div>
  );
}

function UserMenu({ dark, toggleDark }: { dark: boolean; toggleDark: () => void }) {
  const { user, reset } = useDemo();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useClickAway<HTMLDivElement>(open, () => setOpen(false));
  const switchTo = (id: string) => { setDemoUser(id); setOpen(false); router.refresh(); };
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button className="who" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
        <div className="av" style={{ background: user.color }}>{user.initials}</div>
        <div className="meta"><b>{user.name.replace("Pak ", "")}</b><span>{ROLE_LABEL[user.role]}</span></div>
        <Icon name="down" size={14} style={{ color: "var(--ink3)" }} />
      </button>
      {open && (
        <div className="menu" role="menu">
          <div className="menu-h">Ganti role demo</div>
          {DEMO_USERS.map((u) => (
            <button key={u.id} className={`menu-i ${u.id === user.id ? "on" : ""}`} onClick={() => switchTo(u.id)} role="menuitemradio" aria-checked={u.id === user.id}>
              <div className="av sm" style={{ background: u.color }}>{u.initials}</div>
              <span className="grow"><b style={{ fontWeight: 600 }}>{u.name}</b><br /><span className="faint tiny">{u.title}</span></span>
              <span className="badge violet">{ROLE_LABEL[u.role]}</span>
            </button>
          ))}
          <div className="menu-sep" />
          <button className="menu-i" onClick={toggleDark}><Icon name={dark ? "sun" : "moon"} size={15} />Tema {dark ? "terang" : "gelap"}</button>
          <button className="menu-i" onClick={() => { reset(); setOpen(false); }}><Icon name="refresh" size={15} />Reset data demo</button>
          <button className="menu-i" onClick={() => { clearDemoUser(); router.push("/login"); router.refresh(); }}><Icon name="logout" size={15} />Keluar</button>
        </div>
      )}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { drafts, canApprove, accountsAll, toasts } = useDemo();
  const [dark, setDark] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDark(document.body.classList.contains("dark")), []);
  const toggleDark = () => {
    const n = !dark;
    setDark(n);
    document.body.classList.toggle("dark", n);
    localStorage.setItem("polia-theme", n ? "dark" : "light");
  };

  const pending = drafts.filter((d) => d.status === "pending_approval" && canApprove(d).ok).length;
  const connIssue = accountsAll.some((a) => a.status === "error" || a.status === "expiring");
  const crumb = CRUMB[path] ?? ["", ""];

  return (
    <div className="app">
      <aside className="side">
        <Link href="/" className="brand"><div className="mark"><i /></div><div className="wordmark">polia<small>AI social strategist</small></div></Link>
        {NAV.map((n, i) =>
          "grp" in n ? <div key={i} className="grp">{n.grp}</div> : (
            <Link key={n.href} href={n.href} className={`nav ${path === n.href ? "on" : ""}`}>
              <Icon name={n.icon} />{n.label}<span className="sp" />
              {"live" in n && n.live && <span className="livedot" title="Data live dari n8n" />}
              {"badge" in n && n.badge === "approvals" && pending > 0 && <span className="pill">{pending}</span>}
              {"badge" in n && n.badge === "connectors" && connIssue && <span className="dot" style={{ background: "#F59E0B" }} title="Ada akun yang perlu perhatian" />}
            </Link>
          ))}
        <div className="orgcard">
          <b>{ORG.name}</b>
          <span>Brand demo fiktif · {ORG.city}</span><br />
          <span className="plan">Paket {ORG.plan}</span>
        </div>
      </aside>

      <div className="main">
        <header className="top">
          <span className="crumb">{crumb[0] && <>{crumb[0]} / </>}<b>{crumb[1]}</b></span>
          <span className="demo-tag">Mode demo</span>
          <Search />
          <button className="iconbtn" onClick={toggleDark} title={dark ? "Tema terang" : "Tema gelap"} aria-label="Ganti tema"><Icon name={dark ? "sun" : "moon"} /></button>
          <Notifications />
          <UserMenu dark={dark} toggleDark={toggleDark} />
        </header>
        {children}
      </div>

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            <span className="ic"><Icon name={t.kind === "err" ? "warn" : t.kind === "info" ? "info" : "check"} size={16} /></span>{t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
