"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_USERS, ROLE_DESC, ROLE_LABEL } from "@/lib/session";
import { setDemoUser } from "@/lib/demo/cookie";
import { Icon } from "@/components/Icon";

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLORS = ["#2DD4BF", "#FBBF24", "#A78BFA", "#60A5FA", "#F472B6", "#FB923C"];

function NetworkArt() {
  const { nodes, edges } = useMemo(() => {
    const r = rng(5);
    const centers = [[180, 220], [520, 160], [760, 330], [300, 520], [640, 600], [900, 120]];
    const nodes = centers.flatMap(([cx, cy], k) =>
      Array.from({ length: 12 }, (_, i) => ({
        x: cx + (r() - 0.5) * 220, y: cy + (r() - 0.5) * 170, r: i === 0 ? 7 : 1.6 + r() * 3.2, c: COLORS[k], k, d: (r() * 6).toFixed(2),
      })));
    const edges: [number, number][] = [];
    nodes.forEach((n, i) => {
      const hub = n.k * 12;
      if (i !== hub) edges.push([hub, i]);
      if (r() < 0.12) edges.push([i, Math.floor(r() * nodes.length)]);
    });
    return { nodes, edges };
  }, []);
  return (
    <svg className="bg" viewBox="0 0 1000 760" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <g opacity={0.55}>
        {edges.map(([a, b], i) => (
          <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke={nodes[a].c} strokeOpacity={0.22} strokeWidth={0.8} />
        ))}
      </g>
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={n.r} fill={n.c} opacity={0.85} style={{ animation: `float 7s ease-in-out ${n.d}s infinite alternate` }} />
      ))}
      <style>{`@keyframes float{from{transform:translateY(0)}to{transform:translateY(-6px)}}`}</style>
    </svg>
  );
}

export function LoginClient() {
  const router = useRouter();
  const [sel, setSel] = useState<string>("rina");
  const [busy, setBusy] = useState(false);
  const user = DEMO_USERS.find((u) => u.id === sel)!;

  const go = () => {
    setBusy(true);
    setDemoUser(sel);
    router.push("/");
    router.refresh();
  };

  return (
    <div className="login">
      <div className="login-art">
        <NetworkArt />
        <div className="content">
          <div className="brand" style={{ padding: 0 }}>
            <div className="mark" style={{ ["--side" as string]: "#060a15" }}><i /></div>
            <div className="wordmark">polia<small>AI social strategist</small></div>
          </div>

          <div style={{ marginTop: "auto" }}>
            <div className="row" style={{ gap: 8, marginBottom: 16 }}>
              <span className="livedot" />
              <span style={{ color: "#a3adc2", fontWeight: 600, fontSize: 12 }}>Trend Radar diperbarui otomatis setiap 24 jam lewat n8n</span>
            </div>
            <h1>Tahu konten apa yang harus dibuat, <em>sebelum tren lewat.</em></h1>
            <p className="lead">Polia memahami produkmu, membaca tren di berita dan sosial media setiap hari, mencocokkannya dengan produk, lalu menyiapkan draf yang tinggal kamu setujui, dari web maupun WhatsApp.</p>
            <div className="login-feats">
              <div className="login-feat"><b>Peta tren</b><span>Klaster topik ala SNA, lengkap dengan alasan kenapa relevan untuk produkmu.</span></div>
              <div className="login-feat"><b>Selalu lewat approval</b><span>Tidak ada yang tayang tanpa persetujuan orang yang berwenang.</span></div>
              <div className="login-feat"><b>Tanpa karangan</b><span>Angka dan klaim hanya dari data produk. Kalau kurang, AI bertanya.</span></div>
            </div>
          </div>
          <div style={{ marginTop: 28, color: "#5d6780", fontSize: 11.5 }}>Demo · brand dan data contoh fiktif, kecuali sinyal Trend Radar yang ditarik dari sumber publik.</div>
        </div>
      </div>

      <div className="login-form">
        <div className="box">
          <span className="demo-tag">Mode demo</span>
          <h2 style={{ marginTop: 12 }}>Masuk ke Polia</h2>
          <p className="muted" style={{ marginTop: 6 }}>Tanpa password. Pilih mau masuk sebagai siapa: tiap role melihat tombol dan izin yang berbeda.</p>

          <div className="col" style={{ marginTop: 20, gap: 8 }} role="radiogroup" aria-label="Pilih akun demo">
            {DEMO_USERS.map((u) => (
              <button key={u.id} type="button" role="radio" aria-checked={sel === u.id} className={`rolecard ${sel === u.id ? "on" : ""}`} onClick={() => setSel(u.id)} onDoubleClick={go}>
                <div className="av lg" style={{ background: u.color }}>{u.initials}</div>
                <div className="grow">
                  <div className="row" style={{ gap: 6 }}><b style={{ fontSize: 13.5 }}>{u.name}</b><span className="badge violet">{ROLE_LABEL[u.role]}</span></div>
                  <div className="faint small">{u.title}</div>
                  <div className="muted small mt4">{ROLE_DESC[u.role]}</div>
                </div>
                <span className="radio" />
              </button>
            ))}
          </div>

          <button className="btn primary" style={{ width: "100%", marginTop: 18, padding: "12px 16px", fontSize: 14 }} onClick={go} disabled={busy}>
            {busy ? "Masuk…" : <>Masuk sebagai {user.name.replace("Pak ", "")} <Icon name="right" /></>}
          </button>

          <div className="note violet" style={{ marginTop: 16 }}>
            <Icon name="info" size={16} />
            <span>Role bisa diganti kapan saja dari menu di pojok kanan atas. Perubahan yang kamu buat tersimpan di browser ini dan bisa di-reset.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
