import { at } from "../time";

/* ---------------- audit log ---------------- */

export interface AuditEntry {
  id: string;
  at: string;
  actor: string; // user id, "ai", "n8n", "system"
  action: string;
  entity: string;
  detail: string;
  channel?: "whatsapp" | "telegram" | "web" | "system";
}

export function seedAudit(): AuditEntry[] {
  return [
    { id: "a1", at: at(0, 10, 15), actor: "rina", action: "draft.create", entity: "d13", detail: "Membuat draf “Kompresor variable speed vs fixed speed”", channel: "web" },
    { id: "a2", at: at(0, 9, 40), actor: "ai", action: "draft.clarify", entity: "d4", detail: "Meminta 3 data sebelum menulis studi kasus (tidak ada di data produk)", channel: "telegram" },
    { id: "a3", at: at(0, 8, 5), actor: "sari", action: "draft.create", entity: "d2", detail: "Mengirim foto + teks lewat WhatsApp untuk profil LinkedIn Pak Budi", channel: "whatsapp" },
    { id: "a4", at: at(0, 8, 2), actor: "system", action: "publish.failed", entity: "d10", detail: "Upload YouTube gagal 3× (401: akses dicabut). Notifikasi dikirim ke Rina.", channel: "system" },
    { id: "a5", at: at(0, 7, 12), actor: "sari", action: "draft.edit", entity: "d1", detail: "Versi 2: mengganti hook TikTok", channel: "web" },
    { id: "a6", at: at(0, 6, 40), actor: "ai", action: "draft.create", entity: "d1", detail: "Draf dari tren “Efisiensi energi pabrik” (skor 91)", channel: "system" },
    { id: "a7", at: at(0, 6, 2), actor: "n8n", action: "radar.run", entity: "trend-radar", detail: "Trend Radar selesai: sinyal baru dari Google News & YouTube", channel: "system" },
    { id: "a8", at: at(-1, 14, 2), actor: "budi", action: "draft.reject", entity: "d12", detail: "Menolak: “Jangan menumpang isu UMK.”", channel: "whatsapp" },
    { id: "a9", at: at(-1, 13, 2), actor: "rina", action: "draft.approve", entity: "d6", detail: "Approve “Sehari bersama teknisi kalibrasi”", channel: "web" },
    { id: "a10", at: at(-1, 11, 0), actor: "system", action: "publish.ok", entity: "d8", detail: "Tayang di Instagram & Facebook", channel: "system" },
    { id: "a11", at: at(-1, 8, 14), actor: "budi", action: "draft.approve", entity: "d5", detail: "Approve “Checklist suku cadang hari pertama pabrik baru”", channel: "whatsapp" },
    { id: "a12", at: at(-2, 19, 30), actor: "budi", action: "draft.approve", entity: "d7", detail: "Approve “Bunyi bearing yang wajib kamu waspadai”", channel: "telegram" },
    { id: "a13", at: at(-2, 9, 30), actor: "rina", action: "rules.update", entity: "approver_rules", detail: "Approver akun perusahaan: Rina atau Pak Budi (siapa pun duluan)", channel: "web" },
    { id: "a14", at: at(-3, 9, 0), actor: "system", action: "publish.ok", entity: "d9", detail: "Tayang di LinkedIn Company Page", channel: "system" },
    { id: "a15", at: at(-3, 8, 0), actor: "rina", action: "product.update", entity: "pB", detail: "Menambah larangan klaim: angka penghematan hanya dari laporan audit", channel: "web" },
    { id: "a16", at: at(-19, 10, 0), actor: "budi", action: "account.connect", entity: "li-budi", detail: "Menghubungkan profil LinkedIn pribadi", channel: "web" },
  ];
}

export const ACTION_LABEL: Record<string, string> = {
  "draft.create": "Draf dibuat", "draft.edit": "Draf diedit", "draft.clarify": "AI bertanya", "draft.approve": "Approve", "draft.reject": "Ditolak",
  "draft.schedule": "Dijadwalkan", "publish.ok": "Tayang", "publish.failed": "Gagal terbit", "publish.retry": "Coba terbit ulang", "radar.run": "Radar n8n",
  "rules.update": "Aturan approver", "product.update": "Produk diubah", "account.connect": "Akun terhubung", "account.reconnect": "Akun dihubungkan ulang",
  "idea.save": "Ide disimpan", "idea.dismiss": "Tren ditolak", "calendar.move": "Jadwal digeser", "settings.update": "Pengaturan", "member.invite": "Undang anggota",
};

/* ---------------- notifications ---------------- */

export type NotifMode = "instant" | "digest_daily" | "digest_weekly" | "off";

export const NOTIF_TYPES: { key: string; label: string; desc: string; options: NotifMode[]; locked?: boolean }[] = [
  { key: "approval_needed", label: "Butuh approval", desc: "Draf menunggu keputusanmu", options: ["instant"], locked: true },
  { key: "publish_failed", label: "Gagal terbit", desc: "Posting gagal setelah 3× percobaan", options: ["instant", "digest_daily"] },
  { key: "published", label: "Sudah tayang", desc: "Posting berhasil terbit", options: ["instant", "digest_daily", "off"] },
  { key: "daily_ideas", label: "Ide harian dari tren", desc: "Tren ↔ produk dengan skor ≥ 60, dikirim pagi", options: ["digest_daily", "off"] },
  { key: "performance", label: "Performa konten", desc: "Ringkasan reach & engagement", options: ["digest_daily", "digest_weekly", "off"] },
  { key: "weekly_plan", label: "Rencana mingguan", desc: "Paket rencana konten minggu depan", options: ["digest_weekly", "off"] },
];

export const MODE_LABEL: Record<NotifMode, string> = { instant: "Langsung", digest_daily: "Digest harian", digest_weekly: "Digest mingguan", off: "Mati" };

export function seedNotifPrefs(): Record<string, { mode: NotifMode; channel: "whatsapp" | "telegram" | "email" }> {
  return {
    approval_needed: { mode: "instant", channel: "whatsapp" },
    publish_failed: { mode: "instant", channel: "whatsapp" },
    published: { mode: "digest_daily", channel: "whatsapp" },
    daily_ideas: { mode: "digest_daily", channel: "whatsapp" },
    performance: { mode: "digest_weekly", channel: "email" },
    weekly_plan: { mode: "digest_weekly", channel: "telegram" },
  };
}

export const INBOX = [
  { id: "n1", kind: "approval", title: "2 draf menunggu approval kamu", at: at(0, 8, 6), href: "/publishing" },
  { id: "n2", kind: "fail", title: "Upload YouTube gagal: akses dicabut", at: at(0, 8, 2), href: "/connectors" },
  { id: "n3", kind: "idea", title: "8 peluang konten baru dari radar pagi ini", at: at(0, 6, 3), href: "/trends" },
  { id: "n4", kind: "warn", title: "Token LinkedIn Company Page habis dalam 5 hari", at: at(-1, 9, 0), href: "/connectors" },
];

/* ---------------- automation ---------------- */

export interface Workflow {
  id: string;
  name: string;
  engine: "n8n" | "worker";
  trigger: string;
  desc: string;
  status: "healthy" | "warning" | "failing" | "paused";
  live?: boolean;
  nodes: { name: string; kind: "trigger" | "step" | "ai" | "out" }[];
  runs: { at: string; ok: boolean; ms: number; note: string }[];
}

export const WORKFLOWS: Workflow[] = [
  {
    id: "trend-radar", name: "Trend Radar", engine: "n8n", trigger: "Setiap hari 06:00 WIB + tombol manual", live: true, status: "healthy",
    desc: "Menarik sinyal dari Google News (per klaster) dan YouTube, menormalkan, lalu mengirim ke Polia lewat API internal.",
    nodes: [
      { name: "Jadwal 06:00 / Webhook", kind: "trigger" }, { name: "Daftar kueri per klaster", kind: "step" }, { name: "Ambil RSS & API", kind: "step" },
      { name: "Urai & normalisasi", kind: "step" }, { name: "Kirim ke Polia", kind: "out" },
    ],
    runs: [],
  },
  {
    id: "brand-ingest", name: "Brand & Product Ingest", engine: "n8n", trigger: "Webhook saat link baru ditambahkan", status: "healthy",
    desc: "Crawl website & profil sosmed, ekstrak produk, USP, tone, lalu menyusun Brand Brief untuk ditinjau manusia.",
    nodes: [
      { name: "Webhook link baru", kind: "trigger" }, { name: "Crawl website", kind: "step" }, { name: "Ambil profil sosmed", kind: "step" },
      { name: "Ekstrak Brand Brief", kind: "ai" }, { name: "Simpan + minta review", kind: "out" },
    ],
    runs: [
      { at: at(-2, 14, 20), ok: true, ms: 48200, note: "Company profile 2026.pdf · 24 halaman" },
      { at: at(-3, 10, 5), ok: true, ms: 96400, note: "Website + LinkedIn + Instagram · 121 halaman" },
    ],
  },
  {
    id: "industry-events", name: "Kalender Event Industri", engine: "n8n", trigger: "Setiap Senin 05:00 WIB", status: "warning",
    desc: "Mengumpulkan pameran, seminar, dan tanggal penting industri (mis. Bulan K3) sebagai sinyal B2B.",
    nodes: [
      { name: "Jadwal Senin", kind: "trigger" }, { name: "RSS asosiasi industri", kind: "step" }, { name: "Ekstrak tanggal & lokasi", kind: "ai" }, { name: "Kirim ke Polia", kind: "out" },
    ],
    runs: [
      { at: at(-2, 5, 0), ok: false, ms: 12100, note: "1 dari 4 sumber RSS tidak merespons (timeout)" },
      { at: at(-9, 5, 0), ok: true, ms: 15800, note: "6 event baru" },
    ],
  },
  {
    id: "publisher", name: "Publisher terjadwal", engine: "worker", trigger: "Antrian job (cek tiap menit)", status: "warning",
    desc: "Menerbitkan posting yang sudah di-approve saat jadwal tiba. Idempotent: cek publikasi sebelum memanggil API. Maks 3× retry.",
    nodes: [{ name: "Job terjadwal", kind: "trigger" }, { name: "Validasi media", kind: "step" }, { name: "Publish per platform", kind: "step" }, { name: "Catat & notifikasi", kind: "out" }],
    runs: [
      { at: at(0, 8, 2), ok: false, ms: 3100, note: "d10 · YouTube 401 (percobaan ke-3)" },
      { at: at(-1, 11, 0), ok: true, ms: 4200, note: "d8 · Instagram + Facebook" },
      { at: at(-3, 9, 0), ok: true, ms: 2600, note: "d9 · LinkedIn Company Page" },
    ],
  },
  {
    id: "digest", name: "Digest harian", engine: "worker", trigger: "Setiap hari 07:00 WIB", status: "healthy",
    desc: "Satu pesan per orang per hari: draf yang menunggu, yang tayang, performa kemarin, dan ide hari ini.",
    nodes: [{ name: "Jadwal 07:00", kind: "trigger" }, { name: "Kumpulkan per user", kind: "step" }, { name: "Ringkas", kind: "ai" }, { name: "Kirim WA/Telegram", kind: "out" }],
    runs: [
      { at: at(0, 7, 0), ok: true, ms: 8400, note: "4 penerima · 3 WhatsApp, 1 Telegram" },
      { at: at(-1, 7, 0), ok: true, ms: 7900, note: "4 penerima" },
    ],
  },
  {
    id: "token-reminder", name: "Pengingat token", engine: "worker", trigger: "Setiap hari 09:00 WIB", status: "healthy",
    desc: "Mengingatkan pemilik akun H-7 dan H-3 sebelum token sosmed habis, dengan link hubungkan ulang.",
    nodes: [{ name: "Jadwal 09:00", kind: "trigger" }, { name: "Cek expires_at", kind: "step" }, { name: "Kirim pengingat", kind: "out" }],
    runs: [{ at: at(-1, 9, 0), ok: true, ms: 600, note: "LinkedIn Company Page · H-6 → Rina" }],
  },
  {
    id: "metrics", name: "Tarik metrik", engine: "worker", trigger: "H+1, H+3, H+7 setelah tayang", status: "healthy",
    desc: "Mengambil impresi, reach, dan interaksi per posting untuk Analytics dan feedback loop skor tren.",
    nodes: [{ name: "Jadwal per posting", kind: "trigger" }, { name: "API insights", kind: "step" }, { name: "Simpan snapshot", kind: "out" }],
    runs: [{ at: at(0, 3, 0), ok: true, ms: 5300, note: "6 posting diperbarui" }],
  },
];

/* ---------------- settings ---------------- */

export const APPROVER_RULES = [
  { account: "LinkedIn Company Page", approvers: ["rina", "budi"], mode: "first" as const },
  { account: "Instagram @sentrapresisi", approvers: ["rina", "budi"], mode: "first" as const },
  { account: "TikTok @sentrapresisi", approvers: ["rina"], mode: "first" as const },
  { account: "YouTube · Sentra Presisi Teknik", approvers: ["rina", "budi"], mode: "all" as const },
  { account: "LinkedIn pribadi · Budi Santoso", approvers: ["budi"], mode: "first" as const, personal: true },
];

export const INVITES = [{ name: "Andi Setiawan", title: "Procurement Lead", role: "viewer", sentAt: at(-1, 10, 0), via: "WhatsApp" }];

/* ---------------- analytics ---------------- */

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ANALYTICS_PLATFORMS = [
  { key: "linkedin", name: "LinkedIn", color: "#0A66C2", base: 1300 },
  { key: "instagram", name: "Instagram", color: "#E1306C", base: 1050 },
  { key: "tiktok", name: "TikTok", color: "#2CF0EA", base: 1600 },
  { key: "facebook", name: "Facebook", color: "#1877F2", base: 380 },
  { key: "youtube", name: "YouTube", color: "#FF4D4D", base: 260 },
];

/** 30 hari reach per platform (offset -29..0). Deterministik. */
export function reachSeries() {
  const r = rng(42);
  return Array.from({ length: 30 }, (_, i) => {
    const day = i - 29;
    const growth = 1 + i * 0.018;
    const row: Record<string, number> & { day: number } = { day } as never;
    for (const p of ANALYTICS_PLATFORMS) {
      const spike = (p.key === "tiktok" && (i === 21 || i === 22)) || (p.key === "linkedin" && i === 26) ? 2.1 : 1;
      const weekend = ((i + 3) % 7 === 0 || (i + 4) % 7 === 0) && p.key === "linkedin" ? 0.55 : 1;
      row[p.key] = Math.round(p.base * growth * spike * weekend * (0.8 + r() * 0.4));
    }
    return row;
  });
}

export const PILLAR_PERF = [
  { id: "edu", posts: 12, er: 6.1 }, { id: "proof", posts: 3, er: 7.4 }, { id: "bts", posts: 6, er: 8.2 }, { id: "insight", posts: 5, er: 4.6 }, { id: "promo", posts: 2, er: 2.1 },
];

export const ORIGIN_PERF = [
  { key: "trend", label: "Dari tren (Polia)", posts: 17, er: 6.8, reach: 61200, color: "#C6F432" },
  { key: "manual", label: "Manual / tim", posts: 8, er: 4.3, reach: 22400, color: "#8E97AB" },
  { key: "chat", label: "Dari chat (WA/Telegram)", posts: 3, er: 6.1, reach: 31800, color: "#5B4CF5" },
];

export const FOLLOWERS = [
  { platform: "TikTok", now: 11800, delta: 1240, color: "#2CF0EA" },
  { platform: "Instagram", now: 6140, delta: 310, color: "#E1306C" },
  { platform: "LinkedIn (Page)", now: 4820, delta: 268, color: "#0A66C2" },
  { platform: "Facebook", now: 2980, delta: 41, color: "#1877F2" },
  { platform: "LinkedIn (Pak Budi)", now: 2310, delta: 182, color: "#0A66C2" },
  { platform: "YouTube", now: 1460, delta: 22, color: "#FF4D4D" },
];

export const BEST_TIMES = [
  { platform: "LinkedIn", slots: "Sel–Kam 07.30–09.00", note: "Plant manager membuka LinkedIn sebelum rapat pagi" },
  { platform: "Instagram", slots: "Setiap hari 11.30–13.00", note: "Jam istirahat shift pagi" },
  { platform: "TikTok", slots: "Setiap hari 19.00–21.30", note: "Setelah pulang kerja" },
];
