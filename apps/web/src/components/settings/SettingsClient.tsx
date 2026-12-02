"use client";

import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { can, DEMO_USERS, ROLE_DESC, ROLE_LABEL, type Role } from "@/lib/session";
import { APPROVER_RULES, INVITES, MODE_LABEL, NOTIF_TYPES, type NotifMode } from "@/lib/mock/ops";
import { ORG } from "@/lib/mock/brand";
import { fmtWhen } from "@/lib/time";
import { Icon, PlatformIcon } from "../Icon";
import { Avatar, Modal, userName, LockHint } from "../ui";

type Tab = "members" | "rules" | "notif" | "org";

const PERMS: [string, Record<Role, string>][] = [
  ["Kirim materi / minta draf", { admin: "✓", approver: "✓", contributor: "✓", viewer: "—" }],
  ["Kelola produk, brand, persona, pilar", { admin: "✓", approver: "—", contributor: "—", viewer: "—" }],
  ["Simpan/tolak tren & ide, isi kalender", { admin: "✓", approver: "✓", contributor: "✓", viewer: "—" }],
  ["Approve posting akun perusahaan", { admin: "✓", approver: "✓ sesuai aturan", contributor: "—", viewer: "—" }],
  ["Approve posting profil pribadi", { admin: "pemilik saja", approver: "pemilik saja", contributor: "pemilik saja", viewer: "—" }],
  ["Connect akun sosmed", { admin: "✓ perusahaan", approver: "pribadi", contributor: "pribadi", viewer: "—" }],
  ["Kelola anggota & role", { admin: "✓", approver: "—", contributor: "—", viewer: "—" }],
  ["Lihat dashboard & terima notifikasi", { admin: "✓", approver: "✓", contributor: "✓", viewer: "✓" }],
];

const CHANNELS: Record<string, [string, string][]> = {
  rina: [["whatsapp", "+62 812-•••-4410"], ["telegram", "@rina_k"]],
  budi: [["whatsapp", "+62 811-•••-0921"]],
  sari: [["whatsapp", "+62 857-•••-3318"], ["telegram", "@sariwl"]],
  dimas: [["telegram", "@dimaspr"]],
};

export function SettingsClient() {
  const s = useDemo();
  const admin = can.manageMembers(s.user.role);
  const [tab, setTab] = useState<Tab>("members");
  const [invite, setInvite] = useState(false);
  const [inv, setInv] = useState({ name: "", phone: "", role: "contributor" as Role });

  return (
    <div className="page">
      <div className="ph"><div><h1>Settings</h1><p>Anggota, role, aturan approval, preferensi notifikasi, dan organisasi.</p></div></div>

      <div className="tabs">
        {([["members", "Anggota & role"], ["rules", "Aturan approval"], ["notif", "Notifikasi saya"], ["org", "Organisasi & paket"]] as const).map(([k, l]) => (
          <button key={k} className={`tab ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === "members" && (
        <div className="col gap16">
          <div className="card" style={{ overflow: "hidden" }}>
            <div className="card-h" style={{ paddingBottom: 12 }}><h3>Anggota tim</h3><span className="cnt">{DEMO_USERS.length}</span><div className="act">{admin ? <button className="btn sm primary" onClick={() => setInvite(true)}><Icon name="plus" />Undang anggota</button> : <LockHint text="Hanya Admin" />}</div></div>
            <table className="tbl">
              <thead><tr><th>Nama</th><th>Role</th><th>Kanal chat terhubung</th><th>Akun pribadi</th><th /></tr></thead>
              <tbody>
                {DEMO_USERS.map((u) => (
                  <tr key={u.id}>
                    <td><span className="row" style={{ gap: 10 }}><Avatar id={u.id} /><span><b>{u.name}</b>{u.id === s.user.id && <span className="badge violet" style={{ marginLeft: 6 }}>Kamu</span>}<div className="faint tiny">{u.title}</div></span></span></td>
                    <td>
                      {admin && u.id !== s.user.id
                        ? <select className="select" style={{ width: 150, padding: "5px 8px" }} defaultValue={u.role} onChange={(e) => { s.log("settings.update", u.id, `Role ${u.name} diubah ke ${ROLE_LABEL[e.target.value as Role]} (demo: login tetap memakai role bawaan)`); s.toast("Tercatat di audit log (demo)", "info"); }}>
                          {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                        </select>
                        : <span className="badge violet">{ROLE_LABEL[u.role]}</span>}
                      <div className="faint tiny mt4">{ROLE_DESC[u.role]}</div>
                    </td>
                    <td><div className="col" style={{ gap: 4 }}>{(CHANNELS[u.id] ?? []).map(([k, v]) => <span key={k} className="plat small"><PlatformIcon platform={k} size={14} />{v}</span>)}</div></td>
                    <td className="small">{u.personalProfile ? <span className="plat"><PlatformIcon platform="linkedin" size={14} />{u.personalProfile.replace("LinkedIn · ", "")}</span> : <span className="faint">—</span>}</td>
                    <td className="faint tiny">aktif</td>
                  </tr>
                ))}
                {INVITES.map((i) => (
                  <tr key={i.name}>
                    <td><span className="row" style={{ gap: 10 }}><div className="av" style={{ background: "var(--surface3)", color: "var(--ink3)" }}>AS</div><span><b>{i.name}</b><div className="faint tiny">{i.title}</div></span></span></td>
                    <td><span className="badge gray">{ROLE_LABEL[i.role as Role]}</span></td>
                    <td className="faint small">Undangan via {i.via} · {fmtWhen(i.sentAt)}</td>
                    <td className="faint">—</td>
                    <td><span className="badge amber">Menunggu</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card" style={{ overflow: "hidden" }}>
            <div className="card-h"><h3><Icon name="shield" size={16} />Matriks izin</h3><span className="sub">dicek di server untuk setiap aksi, dari web maupun chat</span></div>
            <table className="tbl" style={{ marginTop: 10 }}>
              <thead><tr><th>Aksi</th>{(Object.keys(ROLE_LABEL) as Role[]).map((r) => <th key={r} style={{ textAlign: "center" }}>{ROLE_LABEL[r]}</th>)}</tr></thead>
              <tbody>
                {PERMS.map(([a, m]) => (
                  <tr key={a}><td>{a}</td>{(Object.keys(ROLE_LABEL) as Role[]).map((r) => <td key={r} style={{ textAlign: "center", fontWeight: m[r].startsWith("✓") ? 700 : 500, color: m[r] === "—" ? "var(--ink3)" : m[r].startsWith("✓") ? "var(--pos)" : "var(--ink2)", background: r === s.user.role ? "var(--accent-soft)" : undefined }}>{m[r]}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "rules" && (
        <div className="grid g-side">
          <div className="card" style={{ overflow: "hidden" }}>
            <div className="card-h" style={{ paddingBottom: 12 }}><h3>Siapa yang approve akun mana</h3></div>
            <table className="tbl">
              <thead><tr><th>Akun</th><th>Approver</th><th>Mode</th></tr></thead>
              <tbody>
                {APPROVER_RULES.map((r) => (
                  <tr key={r.account}>
                    <td><b>{r.account}</b>{r.personal && <div className="faint tiny">Profil pribadi: tidak bisa diubah</div>}</td>
                    <td><span className="row" style={{ gap: 8 }}><span className="avstack">{r.approvers.map((a) => <Avatar key={a} id={a} size="sm" />)}</span><span className="small">{r.approvers.map((a) => userName(a).replace("Pak ", "").split(" ")[0]).join(", ")}</span></span></td>
                    <td>
                      {admin && !r.personal ? (
                        <select className="select" style={{ width: 190, padding: "5px 8px" }} defaultValue={r.mode} onChange={(e) => { s.log("rules.update", "approver_rules", `${r.account}: mode ${e.target.value === "all" ? "semua harus setuju" : "siapa pun duluan"}`); s.toast("Aturan approver disimpan"); }}>
                          <option value="first">Siapa pun duluan</option>
                          <option value="all">Semua harus setuju</option>
                        </select>
                      ) : <span className="badge gray">{r.personal ? "Pemilik saja" : r.mode === "all" ? "Semua harus setuju" : "Siapa pun duluan"}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="col gap16">
            {[["check", "Tidak pernah auto-post", "Penjadwalan boleh otomatis, tapi setiap posting harus sudah di-approve."], ["user", "Profil pribadi = pemiliknya", "Posting ke profil pribadi hanya bisa di-approve pemilik profil, termasuk bila kamu Admin."], ["x", "Satu penolakan membatalkan", "Pada mode “semua harus setuju”, satu reject langsung membatalkan draf."], ["refresh", "Edit = approval ulang", "Varian yang diubah setelah approve kembali ke status menunggu approval."], ["clock", "Kedaluwarsa 72 jam", "Draf yang tidak diputuskan dalam 72 jam berstatus kedaluwarsa (bisa diatur)."]].map(([i, t, d]) => (
              <div key={t} className="card pad row" style={{ alignItems: "flex-start", gap: 12, padding: 14 }}>
                <div className="conn-ic" style={{ background: "var(--accent-soft)", color: "var(--accent)", width: 32, height: 32 }}><Icon name={i} size={16} /></div>
                <div><b>{t}</b><div className="muted small mt4">{d}</div></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "notif" && (
        <div className="grid g-side">
          <div className="card" style={{ overflow: "hidden" }}>
            <div className="card-h" style={{ paddingBottom: 12 }}><h3>Preferensi notifikasi · {s.user.name}</h3></div>
            <table className="tbl">
              <thead><tr><th>Jenis</th><th>Cara kirim</th><th>Kanal</th></tr></thead>
              <tbody>
                {NOTIF_TYPES.map((t) => {
                  const p = s.notif[t.key];
                  return (
                    <tr key={t.key}>
                      <td><b>{t.label}</b><div className="faint tiny">{t.desc}</div></td>
                      <td>
                        {t.locked ? <span className="row small" style={{ gap: 6 }}><span className="badge violet">Langsung</span><span className="faint tiny">tidak bisa dimatikan</span></span> : (
                          <div className="seg" style={{ display: "inline-flex" }}>
                            {t.options.map((o) => <button key={o} className={p.mode === o ? "on" : ""} onClick={() => s.setNotif(t.key, { mode: o as NotifMode })}>{MODE_LABEL[o as NotifMode]}</button>)}
                          </div>
                        )}
                      </td>
                      <td>
                        <select className="select" style={{ width: 140, padding: "5px 8px" }} value={p.channel} disabled={p.mode === "off"} onChange={(e) => s.setNotif(t.key, { channel: e.target.value as "whatsapp" | "telegram" | "email" })}>
                          <option value="whatsapp">WhatsApp</option><option value="telegram">Telegram</option><option value="email">Email</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="col gap16">
            <div className="card pad">
              <div className="eyebrow">Kenapa digest, bukan instan?</div>
              <p className="muted small mt8" style={{ lineHeight: 1.6 }}>Bawaannya satu pesan per orang per hari: draf yang menunggu, yang tayang, performa kemarin, dan ide hari ini. Lebih tenang untuk tim, dan lebih hemat biaya WhatsApp (dihitung per pesan).</p>
            </div>
            <div className="card pad">
              <div className="eyebrow">Perkiraan pesan WhatsApp kamu</div>
              <div className="row mt8" style={{ alignItems: "baseline", gap: 6 }}><b style={{ fontSize: 24 }}>{NOTIF_TYPES.reduce((a, t) => a + (s.notif[t.key].channel === "whatsapp" ? ({ instant: 12, digest_daily: 30, digest_weekly: 4, off: 0 } as Record<string, number>)[s.notif[t.key].mode] : 0), 0)}</b><span className="faint">pesan / bulan</span></div>
              <p className="faint tiny mt4">Simulasi dari preferensi di samping. Telegram tidak dikenai biaya per pesan.</p>
            </div>
          </div>
        </div>
      )}

      {tab === "org" && (
        <div className="grid g2">
          <div className="card pad">
            <div className="eyebrow">Organisasi</div>
            {[["Nama", ORG.name], ["Niche Trend Radar", ORG.niche], ["Lokasi", ORG.city], ["Zona waktu", "Asia/Jakarta (WIB)"], ["Bahasa konten", "Bahasa Indonesia"], ["Retensi media", "90 hari setelah tayang (bisa diatur)"]].map(([k, v]) => (
              <div key={k} className="li"><span className="grow faint">{k}</span><b>{v}</b></div>
            ))}
            <div className="sec"><h4><Icon name="lock" size={13} />Keamanan</h4>
              <div className="li"><span className="grow">Konfirmasi PIN untuk posting pertama & akun perusahaan</span><span className="badge green">Aktif</span></div>
              <div className="li"><span className="grow">Tombol approval chat ditandatangani (draft + versi)</span><span className="badge green">Aktif</span></div>
              <div className="li"><span className="grow">Token OAuth terenkripsi AES-256-GCM</span><span className="badge green">Aktif</span></div>
            </div>
          </div>
          <div className="card pad">
            <div className="row between"><div className="eyebrow">Paket</div><span className="badge lime">{ORG.plan}</span></div>
            {[["Posting bulan ini", 28, 90], ["Akun sosmed", 6, 8], ["Anggota", 4, 10], ["Produk", 4, 10], ["Pesan WhatsApp", 412, 1500]].map(([l, n, m]) => (
              <div key={l as string} style={{ marginTop: 14 }}>
                <div className="row between small"><b>{l}</b><span className="faint">{n} / {m}</span></div>
                <div className="bar mt4"><i style={{ width: `${((n as number) / (m as number)) * 100}%` }} /></div>
              </div>
            ))}
            <div className="note mt16"><Icon name="info" size={15} /><span>Mode demo: angka paket dan tagihan hanya contoh.</span></div>
          </div>
        </div>
      )}

      <Modal open={invite} onClose={() => setInvite(false)} title="Undang anggota"
        footer={<><button className="btn" onClick={() => setInvite(false)}>Batal</button><button className="btn primary" disabled={!inv.name || !inv.phone} onClick={() => { s.log("member.invite", inv.phone, `Undang ${inv.name} sebagai ${ROLE_LABEL[inv.role]}`); s.toast(`Undangan dikirim ke ${inv.name} lewat WhatsApp (simulasi)`); setInvite(false); setInv({ name: "", phone: "", role: "contributor" }); }}>Kirim undangan</button></>}>
        <div className="col gap12">
          <div className="field"><label>Nama</label><input className="input" value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} autoFocus /></div>
          <div className="field"><label>Nomor WhatsApp atau username Telegram</label><input className="input" value={inv.phone} onChange={(e) => setInv({ ...inv, phone: e.target.value })} placeholder="+62… atau @username" /></div>
          <div className="field"><label>Role</label><select className="select" value={inv.role} onChange={(e) => setInv({ ...inv, role: e.target.value as Role })}>{(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]} · {ROLE_DESC[r]}</option>)}</select></div>
        </div>
      </Modal>
    </div>
  );
}
