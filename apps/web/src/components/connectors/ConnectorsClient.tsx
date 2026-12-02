"use client";

import { useState } from "react";
import type { LiveTrends } from "@/lib/live-types";
import { useDemo } from "@/lib/demo/store";
import { can } from "@/lib/session";
import { CHAT_CHANNELS, PLATFORM_META, PUBLISH_PROVIDERS, type SocialAccount } from "@/lib/mock/connectors";
import { sourceState, STATE_COLOR, STATE_LABEL } from "@/lib/radar-status";
import { fmtWhen } from "@/lib/time";
import { Icon, PlatformIcon } from "../Icon";
import { Avatar, Modal, userName, LockHint } from "../ui";

const STATUS: Record<SocialAccount["status"], { label: string; tone: string }> = {
  active: { label: "Aktif", tone: "green" }, expiring: { label: "Token hampir habis", tone: "amber" }, error: { label: "Error", tone: "red" },
  disconnected: { label: "Belum terhubung", tone: "gray" }, review: { label: "Menunggu review", tone: "blue" },
};

export function ConnectorsClient({ live }: { live: LiveTrends }) {
  const s = useDemo();
  const [oauth, setOauth] = useState<SocialAccount | null>(null);

  const mayConnect = (a: SocialAccount) => (a.ownerType === "person" ? a.ownerUserId === s.user.id : can.connectCompanyAccount(s.user.role));
  const gn = sourceState(live, "gnews");
  const yt = sourceState(live, "youtube");

  const dataSources = [
    { name: "Google News RSS (Indonesia)", icon: "news", live: true, st: gn.state, note: gn.src ? `${gn.src.count} sinyal pada run terakhir` : "Kueri per klaster, 24 jam terakhir" },
    { name: "YouTube Data API v3", icon: "youtube", live: true, st: yt.state, note: yt.state === "unconfigured" ? "Isi YOUTUBE_API_KEY di server untuk mengaktifkan" : yt.src ? `${yt.src.count} video pada run terakhir` : "Pencarian video 7 hari per klaster" },
    { name: "TikTok Creative Center", icon: "tiktok", live: false, mock: { ok: false, text: "Gagal · coba ulang 07:00" }, note: "Penyedia data pihak ketiga (tidak ada API resmi)" },
    { name: "Hashtag Instagram", icon: "instagram", live: false, mock: { ok: true, text: "OK" }, note: "Penyedia data berlisensi" },
    { name: "Sinyal LinkedIn industri", icon: "linkedin", live: false, mock: { ok: true, text: "OK" }, note: "Berita & topik industri (LinkedIn tidak punya API tren)" },
    { name: "Kalender event & asosiasi industri", icon: "calendar", live: false, mock: { ok: false, text: "1 dari 4 RSS timeout" }, note: "Pameran, seminar, Bulan K3" },
  ];

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Konektor</h1><p>Akun sosial media tujuan posting, kanal chat untuk tim, dan sumber data Trend Radar.</p></div>
      </div>

      <div className="note violet"><Icon name="shield" size={16} /><span>Token OAuth klien disimpan terenkripsi (AES-256-GCM) dan hanya dipakai Polia Core. <b>n8n tidak pernah memegang kredensial sosmed klien</b>: n8n hanya menjalankan riset tren dan ingest memakai API key milik Polia.</span></div>

      <div>
        <div className="row" style={{ marginBottom: 10 }}><h3 style={{ fontSize: 15 }}>Akun sosial media</h3><span className="cnt">{s.accountsAll.filter((a) => a.status !== "disconnected").length} terhubung</span></div>
        <div className="grid g3">
          {s.accountsAll.map((a) => {
            const st = STATUS[a.status];
            const meta = PLATFORM_META[a.platform];
            return (
              <div key={a.id} className="conn" style={a.status === "error" ? { borderColor: "var(--neg)" } : a.status === "expiring" ? { borderColor: "var(--warn)" } : undefined}>
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <PlatformIcon platform={a.platform} size={40} />
                  <div className="grow"><b style={{ fontSize: 14 }}>{a.name}</b><div className="faint small">{meta.name} · {a.handle}</div></div>
                  <span className={`badge ${st.tone}`}><span className="dot" />{st.label}</span>
                </div>
                <div className="row wrap" style={{ gap: 6 }}>
                  <span className="mchip">{a.ownerType === "person" ? <><Icon name="user" size={12} />Pribadi · {userName(a.ownerUserId!)}</> : <><Icon name="users" size={12} />Perusahaan</>}</span>
                  {a.status !== "disconnected" && <span className="mchip">{a.via === "direct" ? "API resmi" : "Lewat aggregator"}</span>}
                  {a.followers != null && <span className="mchip">{a.followers.toLocaleString("id-ID")} pengikut</span>}
                  {a.expiresInDays != null && a.status !== "error" && <span className={`mchip ${a.expiresInDays <= 7 ? "risk" : ""}`}><Icon name="clock" size={12} />token {a.expiresInDays} hari</span>}
                </div>
                {a.statusNote && <div className={a.status === "error" ? "risk" : "note"} style={a.status === "error" ? { background: "var(--neg-soft)", borderColor: "transparent", color: "var(--neg)", marginBottom: 0 } : { background: "var(--warn-soft)", color: "var(--warn)" }}><Icon name="warn" size={14} /><span>{a.statusNote}</span></div>}
                <div className="row" style={{ marginTop: "auto", borderTop: "1px solid var(--line2)", paddingTop: 10 }}>
                  {a.connectedBy ? <span className="row faint tiny grow" style={{ gap: 6 }}><Avatar id={a.connectedBy} size="sm" />dihubungkan {userName(a.connectedBy).replace("Pak ", "").split(" ")[0]}</span> : <span className="grow faint tiny">{a.scopes.length ? a.scopes.join(", ") : "Belum ada izin"}</span>}
                  {mayConnect(a)
                    ? <button className={`btn sm ${a.status === "error" || a.status === "expiring" || a.status === "disconnected" ? "primary" : ""}`} onClick={() => setOauth(a)}><Icon name={a.status === "disconnected" ? "plus" : "refresh"} />{a.status === "disconnected" ? "Hubungkan" : "Hubungkan ulang"}</button>
                    : <LockHint text={a.ownerType === "person" ? "Hanya pemilik profil" : "Hanya Admin"} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <div className="card-h"><h3><Icon name="chat" size={16} />Kanal chat tim</h3><span className="sub">kirim materi, minta draf, approve, digest</span></div>
          <div className="card-b">
            {CHAT_CHANNELS.map((c) => (
              <div key={c.id} className="li" style={{ alignItems: "flex-start" }}>
                <PlatformIcon platform={c.id === "wa" ? "whatsapp" : c.id === "tg" ? "telegram" : "email"} size={30} />
                <div className="grow">
                  <div className="row" style={{ gap: 6 }}><span className="t">{c.kind}</span><span className="badge green"><span className="dot" />Aktif</span><span className="tag-mock">CONTOH</span></div>
                  <div className="faint small">{c.name}</div>
                  <div className="muted small mt4">{c.note}</div>
                </div>
                <div style={{ textAlign: "right", whiteSpace: "nowrap" }}><b>{c.members} anggota</b><div className="faint tiny">{c.messages30d} pesan · {c.cost30d}</div></div>
              </div>
            ))}
            <p className="faint tiny mt8">Biaya WhatsApp dihitung per pesan (termasuk balasan di jendela 24 jam sejak 1 Okt 2026) dan dicatat per tenant. Telegram tanpa biaya per pesan.</p>
          </div>
        </div>
        <div className="card">
          <div className="card-h"><h3><Icon name="send" size={16} />Jalur publikasi</h3></div>
          <div className="card-b">
            {PUBLISH_PROVIDERS.map((p) => (
              <div key={p.name} className="li" style={{ alignItems: "flex-start" }}>
                <Icon name="bolt" size={18} />
                <div className="grow"><span className="t">{p.name}</span><div className="faint small">{p.platforms}</div><div className="muted small mt4">{p.status}</div></div>
              </div>
            ))}
            <div className="note mt12"><Icon name="info" size={15} /><span>Semua platform lewat satu interface <span className="mono">Publisher</span>, jadi satu platform bisa pindah dari aggregator ke API resmi setelah audit lolos tanpa mengubah alur approval.</span></div>
          </div>
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div className="card-h"><h3><Icon name="radar" size={16} />Sumber data Trend Radar</h3><span className="sub">dijalankan n8n setiap 24 jam · {live.lastRun ? `run terakhir ${fmtWhen(live.lastRun.startedAt)}` : "belum ada run"}</span></div>
        <table className="tbl" style={{ marginTop: 10 }}>
          <thead><tr><th>Sumber</th><th>Jenis data</th><th>Keterangan</th><th>Status</th></tr></thead>
          <tbody>
            {dataSources.map((d) => {
              const color = d.live ? STATE_COLOR[d.st!] : d.mock!.ok ? "var(--pos)" : "var(--neg)";
              const text = d.live ? STATE_LABEL[d.st!] : d.mock!.text;
              return (
                <tr key={d.name}>
                  <td><span className="plat">{d.icon === "calendar" ? <Icon name="calendar" size={15} /> : <PlatformIcon platform={d.icon} />}{d.name}</span></td>
                  <td>{d.live ? <span className="tag-live">LIVE</span> : <span className="tag-mock">CONTOH</span>}</td>
                  <td className="muted small">{d.note}</td>
                  <td><span className="row small bold" style={{ color, gap: 6 }}><span className="dot" style={{ background: color }} />{text}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="faint tiny" style={{ padding: "10px 16px" }}>Setiap sumber berjalan terpisah dengan health check: satu sumber gagal tidak menghentikan radar. Sumber yang melarang scraping memakai penyedia data berlisensi.</p>
      </div>

      <Modal open={!!oauth} onClose={() => setOauth(null)} title={oauth ? `Hubungkan ${PLATFORM_META[oauth.platform].name}` : ""}
        footer={<><button className="btn" onClick={() => setOauth(null)}>Batal</button><button className="btn primary" onClick={() => { if (oauth) s.reconnect(oauth.id); setOauth(null); }}><Icon name="ext" />Lanjut ke {oauth ? PLATFORM_META[oauth.platform].name : ""}</button></>}>
        {oauth && (
          <div className="col gap12">
            <div className="row"><PlatformIcon platform={oauth.platform} size={36} /><div><b>{oauth.name}</b><div className="faint small">{oauth.handle}</div></div></div>
            <p className="muted">Kamu akan diarahkan ke halaman izin {PLATFORM_META[oauth.platform].name}. Polia hanya meminta izin yang diperlukan:</p>
            <div className="kws">{(oauth.scopes.length ? oauth.scopes : ["publish"]).map((x) => <span key={x} className="kw mono">{x}</span>)}</div>
            {oauth.platform === "linkedin" && oauth.ownerType === "organization" && <div className="note"><Icon name="info" size={15} /><span>Company Page memakai LinkedIn Community Management API (app terpisah dari profil pribadi). Token berlaku ±60 hari; Polia mengingatkan H-7 dan H-3.</span></div>}
            <div className="note violet"><Icon name="info" size={15} /><span>Mode demo: tidak ada akun asli yang dihubungkan. Status akan berubah menjadi aktif.</span></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
