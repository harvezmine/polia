"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDemo } from "@/lib/demo/store";
import { can } from "@/lib/session";
import { BRAND, ORG, PERSONAS, PILLARS, PRODUCTS, productById, type Product } from "@/lib/mock/brand";
import { CLUSTERS, OPP, SCORE } from "@/lib/mock/trends";
import { at, fmtWhen } from "@/lib/time";
import { Icon, PlatformIcon } from "../Icon";
import { Drawer, Modal, Score, LockHint } from "../ui";

type Tab = "products" | "brief" | "audience" | "sources";

const STEPS = ["Crawl halaman & profil", "Ekstrak produk, USP, harga", "Susun draf Brand Brief", "Menunggu review manusia"];

export function ProductsClient({ openId }: { openId: string | null }) {
  const s = useDemo();
  const admin = can.manageProducts(s.user.role);
  const [tab, setTab] = useState<Tab>("products");
  const [open, setOpen] = useState<Product | null>(productById(openId));
  const [editBrief, setEditBrief] = useState(false);
  const [brief, setBrief] = useState(s.brief);
  const [ingest, setIngest] = useState(false);
  const [url, setUrl] = useState("");
  const [step, setStep] = useState(-1);

  useEffect(() => { if (!editBrief) setBrief(s.brief); }, [s.brief, editBrief]); // eslint-disable-line react-hooks/set-state-in-effect
  useEffect(() => {
    if (step < 0 || step >= STEPS.length) return;
    const t = setTimeout(() => setStep((x) => x + 1), 1100);
    return () => clearTimeout(t);
  }, [step]);
  useEffect(() => {
    if (step === STEPS.length) { s.log("product.update", "ingest", `Ingest link ${url || "baru"} selesai (simulasi n8n)`); s.toast("Ingest selesai. Draf Brand Brief menunggu review."); }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const best = (p: Product) => CLUSTERS.map((c) => ({ c, s: SCORE[c.id][p.id] })).filter((x) => !x.c.sensitive).sort((a, b) => b.s - a.s)[0];

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Produk & Brand</h1><p>Sumber fakta untuk AI. Draf hanya boleh memakai klaim, angka, dan nama yang ada di sini atau di input tim.</p></div>
        <div className="tools">
          {admin ? <button className="btn primary" onClick={() => { setIngest(true); setStep(-1); }}><Icon name="link" />Import dari link</button> : <LockHint text="Hanya Admin yang mengelola produk & brand" />}
        </div>
      </div>

      <div className="tabs">
        {([["products", `Produk`, PRODUCTS.length], ["brief", "Brand Brief", null], ["audience", "Persona & pilar", PERSONAS.length], ["sources", "Sumber ingest", BRAND.sources.length]] as const).map(([k, l, n]) => (
          <button key={k} className={`tab ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{l}{n != null && <span className="cnt">{n}</span>}</button>
        ))}
      </div>

      {tab === "products" && (
        <div className="grid g2">
          {PRODUCTS.map((p) => {
            const b = best(p);
            return (
              <button key={p.id} className="card pad" style={{ textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: 12 }} onClick={() => setOpen(p)}>
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <div className="conn-ic" style={{ background: `color-mix(in srgb, ${p.color} 18%, transparent)`, color: p.color }}><Icon name="box" size={20} /></div>
                  <div className="grow"><div className="faint tiny bold" style={{ textTransform: "uppercase", letterSpacing: ".06em" }}>{p.category}</div><h3 style={{ fontSize: 16 }}>{p.name}</h3></div>
                  <span className="badge green">{p.status}</span>
                </div>
                <p className="muted" style={{ lineHeight: 1.55 }}>{p.description}</p>
                <div className="kws">{p.usp.map((u) => <span key={u} className="kw">✓ {u}</span>)}</div>
                <div className="row wrap small" style={{ gap: 14, color: "var(--ink2)" }}>
                  <span><Icon name="target" size={13} /> {p.targetMarkets.join(", ")}</span>
                  <span>{p.priceRange}</span>
                  <span>{p.posts30d} posting/30 hari</span>
                </div>
                <div className="row" style={{ borderTop: "1px solid var(--line2)", paddingTop: 10, gap: 8 }}>
                  <Icon name="radar" size={14} /><span className="small grow">Tren terdekat: <b>{b.c.name}</b></span><Score s={b.s} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {tab === "brief" && (
        <div className="grid g-side">
          <div className="card pad">
            <div className="row between">
              <div className="eyebrow"><span className="ai">✦ AI</span>Disusun dari {BRAND.sources.length} sumber · diedit manusia</div>
              {admin && !editBrief && <button className="btn sm" onClick={() => setEditBrief(true)}><Icon name="edit" />Edit</button>}
            </div>
            <h2 style={{ fontSize: 18, marginTop: 10 }}>{ORG.name}</h2>
            {editBrief ? (
              <div className="col mt12">
                <textarea className="textarea" style={{ minHeight: 200 }} value={brief} onChange={(e) => setBrief(e.target.value)} />
                <div className="row" style={{ justifyContent: "flex-end" }}><button className="btn" onClick={() => setEditBrief(false)}>Batal</button><button className="btn primary" onClick={() => { s.setBrief(brief); setEditBrief(false); }}>Simpan</button></div>
              </div>
            ) : <p className="narr mt12" style={{ fontSize: 14 }}>{s.brief}</p>}
            <div className="sec"><h4>Tone of voice</h4><div className="kws">{BRAND.tone.map((t) => <span key={t} className="kw">{t}</span>)}</div></div>
            <div className="sec">
              <h4><Icon name="shield" size={13} />Jangan pernah katakan</h4>
              <div className="kws">{BRAND.doNotSay.map((t) => <span key={t} className="kw" style={{ color: "var(--neg)", background: "var(--neg-soft)", borderColor: "transparent" }}>✕ {t}</span>)}</div>
              <p className="faint tiny mt8">Diperiksa otomatis setelah AI membuat draf. Draf yang melanggar diberi tanda sebelum dikirim ke approver.</p>
            </div>
          </div>
          <div className="col gap16">
            <div className="card pad">
              <div className="eyebrow">Fakta organisasi</div>
              {[["Lokasi", ORG.city], ["Niche radar", ORG.niche], ["Website", ORG.website], ["Berdiri", String(ORG.founded)], ["Ukuran", ORG.employees]].map(([k, v]) => (
                <div key={k} className="li"><span className="grow faint">{k}</span><b>{v}</b></div>
              ))}
            </div>
            <div className="card pad">
              <div className="eyebrow"><Icon name="info" size={13} />Aturan no-fabrication</div>
              <p className="muted small mt8" style={{ lineHeight: 1.6 }}>Setelah draf dibuat, Polia membandingkan nama orang, instansi, angka, dan klaim produk dengan input user + data di halaman ini. Yang tidak punya sumber ditandai, lalu AI bertanya atau memakai placeholder seperti <span className="ph-fill">[nama mitra?]</span>.</p>
            </div>
          </div>
        </div>
      )}

      {tab === "audience" && (
        <div className="grid g-main">
          <div className="grid g2">
            {PERSONAS.map((p) => (
              <div key={p.id} className="card pad">
                <div className="row"><div className="av lg" style={{ background: "var(--surface3)", color: "var(--ink2)" }}><Icon name="user" size={18} /></div><div className="grow"><b style={{ fontSize: 14 }}>{p.name}</b><div className="faint small">{p.role}</div></div><span className="badge violet">{p.share}%</span></div>
                <div className="sec" style={{ marginTop: 12, paddingTop: 10 }}><h4>Masalah yang dipikirkan</h4>{p.pains.map((x) => <div key={x} className="small muted" style={{ padding: "2px 0" }}>• {x}</div>)}</div>
                <div className="row mt8" style={{ gap: 6 }}>{p.platforms.map((x) => <span key={x} className="mchip"><PlatformIcon platform={x.toLowerCase()} size={12} />{x}</span>)}</div>
              </div>
            ))}
          </div>
          <div className="card pad">
            <div className="eyebrow">Pilar konten & target porsi</div>
            <div className="col mt12" style={{ gap: 12 }}>
              {PILLARS.map((p) => (
                <div key={p.id}>
                  <div className="row between"><span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: p.color }} /><b>{p.name}</b></span><b>{p.target}%</b></div>
                  <div className="faint small">{p.desc}</div>
                  <div className="bar mt4"><i style={{ width: `${p.target * 2}%`, background: p.color }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "sources" && (
        <div className="card" style={{ overflow: "hidden" }}>
          <table className="tbl">
            <thead><tr><th>Sumber</th><th>Jenis</th><th>Halaman/unggahan</th><th>Status</th><th>Diproses</th></tr></thead>
            <tbody>
              {BRAND.sources.map((x) => (
                <tr key={x.url}><td><b>{x.url}</b></td><td>{x.kind}</td><td>{x.pages}</td><td><span className="badge green"><span className="dot" />Selesai</span></td><td className="faint">{fmtWhen(at(x.at, 10))}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="row" style={{ padding: 14, borderTop: "1px solid var(--line)" }}>
            <PlatformIcon platform="n8n" /><span className="small muted grow">Ingest dijalankan workflow n8n <b>Brand & Product Ingest</b>. Hasilnya selalu ditinjau manusia sebelum dipakai AI.</span>
            <Link href="/automation" className="linkbtn">Lihat workflow →</Link>
          </div>
        </div>
      )}

      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ""} sub={open?.category}>
        {open && (
          <>
            <p className="narr">{open.description}</p>
            <div className="sec"><h4>USP (sumber fakta AI)</h4><div className="kws">{open.usp.map((u) => <span key={u} className="kw">✓ {u}</span>)}</div></div>
            <div className="sec"><h4>Target market</h4><div className="kws">{open.targetMarkets.map((u) => <span key={u} className="kw">{u}</span>)}</div></div>
            <div className="sec"><h4>Kisaran harga</h4><b>{open.priceRange}</b></div>
            <div className="sec"><h4>Larangan klaim</h4>{open.forbiddenClaims.map((f) => <div key={f} className="risk"><Icon name="shield" size={14} /><span>{f}</span></div>)}</div>
            <div className="sec">
              <h4>Kecocokan dengan tren saat ini</h4>
              {CLUSTERS.map((c) => ({ c, s: SCORE[c.id][open.id] })).sort((a, b) => b.s - a.s).map((x) => (
                <Link key={x.c.id} href={`/trends?cluster=${x.c.id}`} className="opp" style={{ display: "block" }}>
                  <div className="r"><span className="dot" style={{ background: x.c.color }} /><span className="nm">{x.c.sensitive ? "⚠ " : ""}{x.c.name}</span><Score s={x.s} /></div>
                  {OPP[`${x.c.id}-${open.id}`] && <p>{OPP[`${x.c.id}-${open.id}`].angle}</p>}
                </Link>
              ))}
            </div>
            <div className="sec"><h4>Link</h4>{open.urls.map((u) => <div key={u} className="mono">{u}</div>)}</div>
          </>
        )}
      </Drawer>

      <Modal open={ingest} onClose={() => setIngest(false)} title="Import produk dari link"
        footer={step < 0 ? <><button className="btn" onClick={() => setIngest(false)}>Batal</button><button className="btn primary" disabled={!url.trim()} onClick={() => setStep(0)}><Icon name="bolt" />Jalankan ingest</button></> : step >= STEPS.length ? <button className="btn primary" onClick={() => { setIngest(false); setTab("brief"); }}>Tinjau Brand Brief</button> : undefined}>
        <div className="col gap12">
          <div className="field"><label>Link website, marketplace, atau akun sosmed</label><input className="input" placeholder="https://… atau instagram.com/…" value={url} onChange={(e) => setUrl(e.target.value)} disabled={step >= 0} autoFocus /><span className="hint">Bisa juga dokumen dari Google Drive. Ingest berjalan di n8n (internal) memakai API key Polia, bukan akun klien.</span></div>
          {step >= 0 && (
            <div className="tl mt8">
              {STEPS.map((t, i) => (
                <div key={t} className={`tl-i ${i < step ? "ok" : i === step ? "wait" : ""}`}><div className="t" style={{ opacity: i <= step ? 1 : 0.45 }}>{t}</div><div className="s">{i < step ? "selesai" : i === step ? "berjalan…" : "menunggu"}</div></div>
              ))}
            </div>
          )}
          <div className="note"><Icon name="info" size={15} /><span>Mode demo: langkah di atas disimulasikan. Di produksi, workflow n8n “Brand & Product Ingest” yang menjalankannya.</span></div>
        </div>
      </Modal>
    </div>
  );
}
