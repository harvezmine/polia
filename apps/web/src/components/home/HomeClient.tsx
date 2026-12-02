"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { LiveTrends } from "@/lib/live-types";
import { useDemo } from "@/lib/demo/store";
import { CLUSTERS, OPP, PLAT } from "@/lib/mock/trends";
import { pairs } from "../trends/TrendDetail";
import { productById } from "@/lib/mock/brand";
import { ACTION_LABEL } from "@/lib/mock/ops";
import { at, dayDiff, fmtDate, fmtTime, fmtWhen, todayWIB } from "@/lib/time";
import { Icon, PlatformIcon } from "../Icon";
import { Avatar, Kpi, Score, StatusBadge, userName } from "../ui";
import { DraftDrawer } from "../DraftDrawer";
import { runHealthy } from "@/lib/radar-status";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jakarta", hour: "numeric", hour12: false }).format(new Date()));
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
}

export function HomeClient({ live }: { live: LiveTrends }) {
  const s = useDemo();
  const [drawer, setDrawer] = useState<string | null>(null);
  const mine = s.drafts.filter((d) => d.status === "pending_approval" && s.canApprove(d).ok);
  const waitingOthers = s.drafts.filter((d) => d.status === "pending_approval" && !s.canApprove(d).ok);
  const upcoming = s.drafts.filter((d) => (d.status === "scheduled" || d.status === "pending_approval") && d.scheduledAt && dayDiff(d.scheduledAt) >= 0 && dayDiff(d.scheduledAt) < 7)
    .sort((a, b) => Date.parse(a.scheduledAt!) - Date.parse(b.scheduledAt!));
  const failed = s.drafts.filter((d) => d.status === "failed");
  const top = pairs().filter((x) => x.s >= 60).slice(0, 4);
  const reach7 = s.drafts.filter((d) => d.metrics && d.publishedAt && dayDiff(d.publishedAt) > -7).reduce((a, d) => a + d.metrics!.reach, 0);
  const accIssues = s.accountsAll.filter((a) => a.status === "error" || a.status === "expiring");

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => at(i, 12)), []);
  const firstName = s.user.name.replace("Pak ", "").split(" ")[0];

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>{greeting()}, {s.user.role === "approver" ? "Pak " : ""}{firstName} 👋</h1>
          <p>{fmtDate(at(0, 12), { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · {mine.length ? <><b>{mine.length} draf</b> menunggu keputusanmu</> : "tidak ada draf yang menunggu kamu"} · radar {live.lastRun ? `jalan ${fmtWhen(live.lastRun.startedAt)}` : "memakai data contoh"}</p>
        </div>
        <div className="tools">
          <Link className="btn" href="/trends"><Icon name="radar" />Lihat peta tren</Link>
          {s.user.role !== "viewer" && <Link className="btn primary" href="/planning"><Icon name="plus" />Rencanakan konten</Link>}
        </div>
      </div>

      <div className="grid g4">
        <Kpi icon="send" label="Menunggu approval saya" value={mine.length} delta={waitingOthers.length ? `+${waitingOthers.length} ke approver lain` : undefined} tone="flat" />
        <Kpi icon="calendar" label="Terjadwal 7 hari" value={upcoming.filter((d) => d.status === "scheduled").length} delta={`${upcoming.length} total slot`} tone="flat" spark={[2, 3, 2, 4, 3, 5, 4]} color="#60A5FA" />
        <Kpi icon="sparkles" label="Peluang tren hari ini" value={top.length + 4} delta="skor ≥ 60" spark={[3, 4, 6, 5, 7, 8, 8]} color="#84CC16" />
        <Kpi icon="chart" label="Reach 7 hari" value={reach7 ? reach7.toLocaleString("id-ID") : "—"} delta="+22%" spark={[8, 9, 9, 12, 11, 14, 16]} color="#5B4CF5" />
      </div>

      {(failed.length > 0 || accIssues.length > 0) && (
        <div className="card pad" style={{ borderColor: "var(--neg)", background: "var(--neg-soft)", boxShadow: "none", padding: "12px 16px" }}>
          <div className="row wrap" style={{ gap: 12 }}>
            <Icon name="warn" size={18} style={{ color: "var(--neg)" }} />
            <b className="neg">Perlu perhatian</b>
            {failed.map((d) => <button key={d.id} className="btn sm" onClick={() => setDrawer(d.id)}>Gagal terbit: {d.title}</button>)}
            {accIssues.map((a) => <Link key={a.id} className="btn sm" href="/connectors"><PlatformIcon platform={a.platform} size={14} />{a.status === "error" ? "Akses dicabut" : `Token habis ${a.expiresInDays} hari`}: {a.name}</Link>)}
          </div>
        </div>
      )}

      <div className="grid g-main">
        <div className="col gap16">
          <div className="card">
            <div className="card-h"><h3><span className="livedot" />Tren hari ini untuk produkmu</h3><span className="sub">dari radar n8n + pencocokan AI</span><div className="act"><Link className="linkbtn" href="/trends">Matriks lengkap →</Link></div></div>
            <div className="card-b">
              {top.map((x) => {
                const o = OPP[`${x.c.id}-${x.p.id}`];
                return (
                  <Link key={`${x.c.id}-${x.p.id}`} href={`/trends?cluster=${x.c.id}`} className="li" style={{ alignItems: "flex-start" }}>
                    <span className="dot" style={{ background: x.c.color, marginTop: 6 }} />
                    <div className="grow">
                      <div className="t">{x.c.name} <span className="faint" style={{ fontWeight: 500 }}>→</span> ◆ {x.p.name}</div>
                      <div className="s mt4">{o.angle}</div>
                      <div className="row mt8" style={{ gap: 6 }}>{o.plat.map((p) => <span key={p} className="mchip">{p}</span>)}{o.risk.length > 0 && <span className="mchip risk">⚠ {o.risk.length} risk flag</span>}<span className="mchip up">▲ {x.c.growth}</span></div>
                    </div>
                    <Score s={x.s} />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3><Icon name="calendar" size={16} />7 hari ke depan</h3><div className="act"><Link className="linkbtn" href="/planning">Buka kalender →</Link></div></div>
            <div className="card-b" style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0,1fr))", gap: 8 }}>
              {days.map((d, i) => {
                const list = upcoming.filter((x) => dayDiff(x.scheduledAt!) === i);
                return (
                  <div key={d} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 8, minHeight: 120, background: i === 0 ? "var(--accent-soft)" : "var(--surface2)" }}>
                    <div className="tiny bold" style={{ color: i === 0 ? "var(--accent)" : "var(--ink3)", textTransform: "uppercase", letterSpacing: ".06em" }}>{i === 0 ? "Hari ini" : fmtDate(d, { weekday: "short" })}</div>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{fmtDate(d, { day: "numeric" })}</div>
                    <div className="col mt8" style={{ gap: 5 }}>
                      {list.map((x) => (
                        <button key={x.id} onClick={() => setDrawer(x.id)} style={{ textAlign: "left", border: "1px solid var(--line)", background: "var(--surface)", borderRadius: 8, padding: "5px 6px", fontSize: 11 }}>
                          <div className="row" style={{ gap: 3 }}>{x.variants.map((v, k) => <PlatformIcon key={k} platform={v.platform} size={12} />)}<span className="faint" style={{ marginLeft: "auto" }}>{fmtTime(x.scheduledAt!)}</span></div>
                          <div className="ellipsis" style={{ fontWeight: 600, marginTop: 2 }}>{x.title}</div>
                          {x.status === "pending_approval" && <div style={{ color: "var(--accent)", fontWeight: 700, fontSize: 10 }}>menunggu approval</div>}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3><Icon name="history" size={16} />Aktivitas terbaru</h3><div className="act"><Link className="linkbtn" href="/audit">Audit log →</Link></div></div>
            <div className="card-b">
              {s.audit.slice(0, 6).map((a) => (
                <div key={a.id} className="li">
                  <Avatar id={a.actor} size="sm" />
                  <div className="grow"><span className="t">{userName(a.actor)}</span> <span className="muted">· {a.detail}</span></div>
                  <span className="badge gray">{ACTION_LABEL[a.action] ?? a.action}</span>
                  <span className="faint tiny" style={{ whiteSpace: "nowrap" }}>{fmtWhen(a.at)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col gap16">
          <div className="card">
            <div className="card-h"><h3><Icon name="send" size={16} />Menunggu approval saya</h3><span className="cnt">{mine.length}</span></div>
            <div className="card-b">
              {mine.length === 0 && <div className="faint">Tidak ada. {s.user.role === "contributor" || s.user.role === "viewer" ? "Role kamu tidak menyetujui posting." : "Semua sudah beres 🎉"}</div>}
              {mine.map((d) => (
                <button key={d.id} className="opp" onClick={() => setDrawer(d.id)}>
                  <div className="r"><span className="row" style={{ gap: 3 }}>{d.variants.map((v, i) => <PlatformIcon key={i} platform={v.platform} size={15} />)}</span><span className="nm ellipsis">{d.title}</span></div>
                  <p>{productById(d.productId)?.short ?? "Umum"} · oleh {userName(d.authorId)} · {d.scheduledAt ? `jadwal ${fmtWhen(d.scheduledAt)}` : "belum dijadwalkan"}</p>
                  {d.flags && <p className="warn" style={{ fontWeight: 600 }}>⚠ {d.flags.length} catatan AI</p>}
                </button>
              ))}
              {waitingOthers.length > 0 && <div className="faint small mt8">{waitingOthers.length} draf lain menunggu approver lain (mis. profil pribadi Pak Budi).</div>}
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3><PlatformIcon platform="whatsapp" size={16} />Digest pagi ini</h3><span className="sub">pratinjau WhatsApp · 07:00</span></div>
            <div className="card-b">
              <div style={{ background: "#0B141A", borderRadius: 14, padding: 14, backgroundImage: "radial-gradient(rgba(255,255,255,.03) 1px, transparent 1px)", backgroundSize: "14px 14px" }}>
                <div style={{ background: "#202C33", color: "#E9EDEF", borderRadius: "10px 10px 10px 2px", padding: "9px 11px", fontSize: 12.5, lineHeight: 1.5, maxWidth: "92%" }}>
                  <b>☀️ Polia · {fmtDate(at(0, 7), { weekday: "long", day: "numeric", month: "short" })}</b><br /><br />
                  📝 <b>{mine.length} draf</b> menunggu approval kamu<br />
                  ✅ <b>1 posting</b> tayang kemarin (IG + FB)<br />
                  📈 Reach kemarin <b>+18%</b> dari rata-rata<br />
                  💡 Ide hari ini: <i>{top[0] ? `${top[0].c.name} → ${top[0].p.short}` : "-"}</i><br /><br />
                  Balas <b>1</b> untuk lihat draf, <b>2</b> untuk ide lengkap.
                  <div style={{ textAlign: "right", fontSize: 10.5, color: "#8696A0", marginTop: 4 }}>07.00</div>
                </div>
                <div className="row mt8" style={{ gap: 6 }}>
                  {["Lihat draf", "Ide lengkap", "Jadwal minggu ini"].map((b) => <span key={b} style={{ background: "#202C33", color: "#53BDEB", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 600 }}>{b}</span>)}
                </div>
              </div>
              <p className="faint small mt8">Satu pesan per orang per hari, sesuai preferensi notifikasi. Approve juga bisa langsung dari tombol di WhatsApp/Telegram.</p>
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3><Icon name="shield" size={16} />Kesehatan sistem</h3></div>
            <div className="card-b">
              <div className="li"><PlatformIcon platform="n8n" /><span className="grow t">Trend Radar (n8n)</span>{live.lastRun ? <span className={`badge ${runHealthy(live) ? "green" : "amber"}`}><span className="dot" />{runHealthy(live) ? "Sehat" : "Sebagian"} · {fmtTime(live.lastRun.startedAt)}</span> : <span className="badge gray">{live.configured ? "Belum jalan" : "Mode contoh"}</span>}</div>
              <div className="li"><Icon name="plug" size={16} /><span className="grow t">Akun sosmed</span><span className="badge green">{s.accountsAll.filter((a) => a.status === "active").length} aktif</span>{accIssues.length > 0 && <span className="badge amber">{accIssues.length} perlu perhatian</span>}</div>
              <div className="li"><Icon name="bolt" size={16} /><span className="grow t">Publisher & digest</span>{failed.length ? <span className="badge red">{failed.length} gagal</span> : <span className="badge green">Sehat</span>}</div>
              <div className="li"><PlatformIcon platform="whatsapp" /><span className="grow t">Kanal chat</span><span className="badge gray">WA · Telegram (mock)</span></div>
              {live.items.length > 0 && (
                <div className="sec">
                  <h4><span className="tag-live">LIVE</span> Sinyal terbaru</h4>
                  {live.items.slice(0, 4).map((it) => (
                    <a key={it.id} href={it.url} target="_blank" rel="noopener noreferrer" className="srcrow" style={{ alignItems: "flex-start" }}>
                      <span className="dot" style={{ background: CLUSTERS.find((c) => c.slug === it.cluster)?.color, marginTop: 5 }} />
                      <span className="grow"><span style={{ fontWeight: 600 }}>{it.title}</span><br /><span className="faint tiny">{PLAT[it.source].n}{it.publisher ? ` · ${it.publisher}` : ""}</span></span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="faint tiny" style={{ textAlign: "center" }}>Hari ini {todayWIB()} (WIB) · <StatusBadge status="pending_approval" /> = belum tayang sampai disetujui orang yang berwenang.</div>
      <DraftDrawer id={drawer} onClose={() => setDrawer(null)} />
    </div>
  );
}
