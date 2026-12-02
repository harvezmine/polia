import { at } from "../time";
import type { ProductId } from "./brand";
import type { Platform } from "./connectors";

export type DraftStatus =
  | "needs_clarification" | "drafting" | "pending_approval" | "approved" | "scheduled"
  | "publishing" | "published" | "failed" | "cancelled" | "expired";

export const STATUS_META: Record<DraftStatus, { label: string; tone: string }> = {
  needs_clarification: { label: "Butuh info", tone: "amber" },
  drafting: { label: "Draf", tone: "gray" },
  pending_approval: { label: "Menunggu approval", tone: "violet" },
  approved: { label: "Disetujui", tone: "blue" },
  scheduled: { label: "Terjadwal", tone: "blue" },
  publishing: { label: "Sedang terbit", tone: "blue" },
  published: { label: "Tayang", tone: "green" },
  failed: { label: "Gagal terbit", tone: "red" },
  cancelled: { label: "Dibatalkan", tone: "gray" },
  expired: { label: "Kedaluwarsa", tone: "gray" },
};

export interface Variant {
  platform: Platform;
  accountId: string;
  format: string;
  body: string;
  hashtags: string[];
  media?: { kind: "image" | "video" | "carousel" | "none"; label: string };
}

export interface Approval {
  userId: string;
  decision: "approve" | "reject" | "edit";
  note?: string;
  channel: "whatsapp" | "telegram" | "web";
  at: string;
}

export interface HistoryEntry {
  version: number;
  at: string;
  by: string; // user id atau "ai"
  note: string;
}

export interface Metrics {
  impressions: number;
  reach: number;
  reactions: number;
  comments: number;
  shares: number;
  saves: number;
  clicks: number;
}

export interface Draft {
  id: string;
  title: string;
  productId?: ProductId;
  clusterSlug?: string;
  pillar: string;
  authorId: string;
  status: DraftStatus;
  version: number;
  createdAt: string;
  scheduledAt?: string;
  publishedAt?: string;
  origin: "trend" | "manual" | "chat";
  channel: "whatsapp" | "telegram" | "web";
  variants: Variant[];
  approvals: Approval[];
  history: HistoryEntry[];
  clarifications?: string[];
  flags?: string[];
  error?: string;
  attempts?: number;
  metrics?: Metrics;
}

const m = (impressions: number, er: number): Metrics => {
  const reach = Math.round(impressions * 0.72);
  const eng = Math.round(impressions * er);
  return { impressions, reach, reactions: Math.round(eng * 0.62), comments: Math.round(eng * 0.09), shares: Math.round(eng * 0.08), saves: Math.round(eng * 0.13), clicks: Math.round(eng * 0.4) };
};

export function seedDrafts(): Draft[] {
  return [
    {
      id: "d1", title: "3 tanda sistem udara tekan pabrikmu boros listrik", productId: "pB", clusterSlug: "energi", pillar: "edu",
      authorId: "sari", status: "pending_approval", version: 2, createdAt: at(0, 7, 12), scheduledAt: at(1, 9, 0), origin: "trend", channel: "web",
      variants: [
        {
          platform: "linkedin", accountId: "li-co", format: "Carousel PDF · 6 slide",
          body: "Tagihan listrik pabrik naik, tapi produksi tidak bertambah? Sering kali penyebabnya tidak terlihat: kebocoran udara tekan.\n\nTiga tanda yang bisa dicek tim maintenance minggu ini:\n\n1️⃣ Kompresor tetap bekerja keras saat lini produksi berhenti\n2️⃣ Ada bunyi desis di sambungan atau selang, terutama saat shift malam yang sepi\n3️⃣ Tekanan di ujung lini turun padahal setelan kompresor tidak berubah\n\nKalau dua dari tiga tanda ini muncul, sistem udara tekan layak diaudit. Tim kami bisa membantu deteksi kebocoran dan menyusun laporannya.\n\nGeser untuk checklist lengkapnya →",
          hashtags: ["#efisiensienergi", "#udaratekan", "#maintenance", "#manufaktur"], media: { kind: "carousel", label: "Carousel 6 slide · checklist" },
        },
        {
          platform: "tiktok", accountId: "tt", format: "Video 30 detik · script",
          body: "HOOK (0–3 dtk): \"Pabrikmu bisa buang listrik tiap malam tanpa sadar.\"\nSCENE 1: Teknisi menyemprot air sabun ke sambungan selang, muncul gelembung.\nVO: \"Ini kebocoran udara tekan. Kecil, tapi kompresornya kerja terus.\"\nSCENE 2: Close-up gauge tekanan turun.\nVO: \"Cek tiga tanda ini minggu ini.\" (teks layar: 3 tanda)\nCTA: \"Simpan video ini buat tim maintenance kamu.\"",
          hashtags: ["#anakteknik", "#hematlistrik", "#pabrik"], media: { kind: "video", label: "Video 9:16 · rekam oleh tim" },
        },
      ],
      approvals: [],
      history: [
        { version: 1, at: at(0, 6, 40), by: "ai", note: "Draf dibuat dari tren “Efisiensi energi pabrik” (skor 91)" },
        { version: 2, at: at(0, 7, 12), by: "sari", note: "Mengganti hook TikTok, menambah CTA checklist" },
      ],
    },
    {
      id: "d2", title: "Refleksi kunjungan ke pabrik mitra di Cikarang", productId: "pD", pillar: "proof",
      authorId: "sari", status: "pending_approval", version: 1, createdAt: at(0, 8, 5), scheduledAt: at(0, 17, 0), origin: "chat", channel: "whatsapp",
      variants: [
        {
          platform: "linkedin", accountId: "li-budi", format: "Teks + 1 foto",
          body: "Pagi ini saya berkunjung ke lini produksi [nama mitra?] di Cikarang bersama tim teknisi kami.\n\nYang paling saya ingat bukan mesinnya, tapi kebiasaan kecil tim mereka: setiap awal shift, operator mencatat bunyi dan suhu mesin di satu lembar kertas. Sederhana, tapi dari catatan itulah kerusakan bisa terlihat lebih awal.\n\nTeknologi predictive maintenance memang menarik, tapi fondasinya tetap disiplin mencatat. Terima kasih untuk tim [nama mitra?] atas waktunya.",
          hashtags: ["#maintenance", "#manufaktur", "#kawasanindustri"], media: { kind: "image", label: "Foto dari WhatsApp · tim di depan mesin" },
        },
      ],
      approvals: [],
      history: [{ version: 1, at: at(0, 8, 5), by: "ai", note: "Draf dibuat dari foto + teks yang dikirim Sari lewat WhatsApp" }],
      flags: ["Nama mitra belum ada di input. AI memakai placeholder [nama mitra?], bukan menebak.", "Foto berisi area produksi mitra. Pastikan sudah ada izin publikasi."],
    },
    {
      id: "d3", title: "Seri “Salah kaprah pakai APD” #1: helm proyek", productId: "pC", clusterSlug: "k3", pillar: "edu",
      authorId: "rina", status: "pending_approval", version: 1, createdAt: at(-1, 15, 30), scheduledAt: at(2, 11, 0), origin: "trend", channel: "web",
      variants: [
        { platform: "instagram", accountId: "ig", format: "Reels 30 detik", body: "Helm proyek bukan cuma soal dipakai, tapi dipakai dengan benar. 3 kesalahan yang paling sering kami lihat di area produksi 👇\n\n1. Tali dagu dibiarkan longgar\n2. Helm dipakai terbalik supaya tidak panas\n3. Helm retak tetap dipakai\n\nSimpan dan kirim ke tim HSE kamu.", hashtags: ["#K3", "#safetyfirst", "#APD", "#bulanK3"], media: { kind: "video", label: "Reels 9:16 · rekam di gudang" } },
        { platform: "tiktok", accountId: "tt", format: "Video 30 detik", body: "POV: kamu HSE officer dan lihat 3 kesalahan ini tiap pagi 😅 #salahkaprahAPD", hashtags: ["#K3", "#anakteknik", "#safetytalk"], media: { kind: "video", label: "Video 9:16" } },
        { platform: "facebook", accountId: "fb", format: "Video", body: "3 kesalahan pemakaian helm proyek yang sering terjadi di area produksi. Sudah dicek di tim kamu?", hashtags: ["#K3"], media: { kind: "video", label: "Video 9:16" } },
      ],
      approvals: [],
      history: [{ version: 1, at: at(-1, 15, 30), by: "ai", note: "Draf dibuat dari tren “K3 & budaya zero accident” (skor 88)" }],
    },
    {
      id: "d4", title: "Studi kasus: downtime turun setelah kalibrasi rutin", productId: "pD", clusterSlug: "pdm", pillar: "proof",
      authorId: "sari", status: "needs_clarification", version: 1, createdAt: at(0, 9, 40), origin: "trend", channel: "telegram",
      variants: [{ platform: "linkedin", accountId: "li-co", format: "Teks + grafik", body: "Selama [berapa bulan?], tim kami menjalankan jadwal kalibrasi rutin di lini [nama lini?]. Hasilnya, downtime turun [berapa persen?].", hashtags: ["#predictivemaintenance", "#studikasus"], media: { kind: "image", label: "Grafik downtime (menunggu data)" } }],
      approvals: [],
      history: [{ version: 1, at: at(0, 9, 40), by: "ai", note: "AI berhenti dan bertanya: angka studi kasus tidak ada di data produk" }],
      clarifications: ["Berapa persen penurunan downtime, dan dalam periode berapa lama?", "Lini atau mesin apa yang dibahas?", "Apakah nama klien boleh disebut? (perlu izin tertulis)"],
    },
    {
      id: "d5", title: "Checklist suku cadang hari pertama pabrik baru", productId: "pA", clusterSlug: "kawasan", pillar: "insight",
      authorId: "sari", status: "scheduled", version: 2, createdAt: at(-2, 10, 0), scheduledAt: at(1, 10, 0), origin: "trend", channel: "web",
      variants: [{ platform: "linkedin", accountId: "li-co", format: "Teks + carousel", body: "Pabrik baru di kawasan industri biasanya fokus ke mesin utama. Yang sering terlupa: suku cadang kecil yang menentukan apakah lini bisa jalan di minggu pertama.\n\nIni checklist yang kami siapkan untuk tim commissioning: bearing cadangan per mesin kritis, V-belt, seal, filter udara tekan, dan sensor pengganti.\n\nStok dekat lokasi berarti lini tidak menunggu kiriman dari luar kota.", hashtags: ["#kawasanindustri", "#commissioning", "#sukucadang"], media: { kind: "carousel", label: "Carousel 5 slide" } }],
      approvals: [{ userId: "budi", decision: "approve", channel: "whatsapp", at: at(-1, 8, 14) }],
      history: [
        { version: 1, at: at(-2, 10, 0), by: "ai", note: "Draf dari tren “Ekspansi kawasan industri”" },
        { version: 2, at: at(-2, 11, 20), by: "sari", note: "Menambah daftar suku cadang" },
      ],
    },
    {
      id: "d6", title: "Sehari bersama teknisi kalibrasi", productId: "pD", clusterSlug: "bts", pillar: "bts",
      authorId: "sari", status: "scheduled", version: 1, createdAt: at(-2, 14, 0), scheduledAt: at(3, 16, 0), origin: "trend", channel: "whatsapp",
      variants: [
        { platform: "tiktok", accountId: "tt", format: "Video 45 detik", body: "06.30 cek alat ukur, 08.00 sampai di pabrik klien, 10.00 kalibrasi timbangan... ikut satu hari bareng Mas Arif, teknisi kalibrasi kami 🔧", hashtags: ["#dayinthelife", "#anakteknik", "#kalibrasi"], media: { kind: "video", label: "Video 9:16 · dikirim lewat WhatsApp" } },
        { platform: "instagram", accountId: "ig", format: "Reels", body: "Sehari bersama teknisi kalibrasi kami. Dari cek alat ukur pagi hari sampai laporan sore.", hashtags: ["#behindthescenes", "#kalibrasi"], media: { kind: "video", label: "Reels 9:16" } },
      ],
      approvals: [{ userId: "rina", decision: "approve", channel: "web", at: at(-1, 13, 2) }],
      history: [{ version: 1, at: at(-2, 14, 0), by: "ai", note: "Draf dari video yang dikirim lewat WhatsApp" }],
      flags: ["Detik 0:21 memperlihatkan layar komputer klien. AI memberi peringatan; tim sudah memburamkan bagian itu."],
    },
    {
      id: "d7", title: "Bunyi bearing yang wajib kamu waspadai", productId: "pA", clusterSlug: "pdm", pillar: "edu",
      authorId: "rina", status: "scheduled", version: 1, createdAt: at(-3, 9, 0), scheduledAt: at(4, 12, 0), origin: "trend", channel: "web",
      variants: [
        { platform: "youtube", accountId: "yt", format: "Shorts 40 detik", body: "Bunyi bearing sehat vs bearing yang mulai rusak. Dengarkan pakai headset 🎧 #maintenance", hashtags: ["#bearing", "#maintenance", "#shorts"], media: { kind: "video", label: "Shorts 9:16" } },
        { platform: "tiktok", accountId: "tt", format: "Video 15 detik", body: "ASMR tapi edukatif: suara bearing sehat vs rusak 🔊", hashtags: ["#ASMR", "#anakteknik", "#bearing"], media: { kind: "video", label: "Video 9:16" } },
      ],
      approvals: [{ userId: "budi", decision: "approve", channel: "telegram", at: at(-2, 19, 30) }],
      history: [{ version: 1, at: at(-3, 9, 0), by: "ai", note: "Draf dari tren “Predictive maintenance” (skor 72)" }],
    },
    {
      id: "d8", title: "Bulan K3: 5 APD wajib di area produksi", productId: "pC", clusterSlug: "k3", pillar: "edu",
      authorId: "sari", status: "published", version: 1, createdAt: at(-3, 10, 0), scheduledAt: at(-1, 11, 0), publishedAt: at(-1, 11, 0), origin: "trend", channel: "web",
      variants: [
        { platform: "instagram", accountId: "ig", format: "Carousel 6 slide", body: "Bulan K3 jadi pengingat yang pas: 5 APD ini wajib ada di area produksi. Geser untuk daftar lengkap dan standar SNI-nya.", hashtags: ["#bulanK3", "#APD", "#K3"], media: { kind: "carousel", label: "Carousel 6 slide" } },
        { platform: "facebook", accountId: "fb", format: "Album", body: "5 APD wajib di area produksi. Sudah lengkap di tim kamu?", hashtags: ["#bulanK3"], media: { kind: "carousel", label: "Album 6 foto" } },
      ],
      approvals: [{ userId: "rina", decision: "approve", channel: "web", at: at(-2, 16, 0) }],
      history: [{ version: 1, at: at(-3, 10, 0), by: "ai", note: "Draf dari tren “K3 & budaya zero accident”" }],
      metrics: m(9840, 0.071),
    },
    {
      id: "d9", title: "Audit energi: mulai dari mana?", productId: "pB", clusterSlug: "energi", pillar: "insight",
      authorId: "rina", status: "published", version: 2, createdAt: at(-5, 9, 0), scheduledAt: at(-3, 9, 0), publishedAt: at(-3, 9, 0), origin: "trend", channel: "web",
      variants: [{ platform: "linkedin", accountId: "li-co", format: "Artikel singkat", body: "Banyak pabrik ingin menurunkan konsumsi energi, tapi bingung mulai dari mana. Dari pengalaman tim kami, urutan paling praktis: ukur dulu, perbaiki kebocoran, baru pertimbangkan investasi besar.", hashtags: ["#auditenergi", "#efisiensienergi"], media: { kind: "image", label: "Infografik 3 langkah" } }],
      approvals: [{ userId: "budi", decision: "approve", channel: "whatsapp", at: at(-4, 17, 45) }],
      history: [{ version: 1, at: at(-5, 9, 0), by: "ai", note: "Draf dari tren" }, { version: 2, at: at(-5, 10, 30), by: "rina", note: "Merapikan paragraf kedua" }],
      metrics: m(14210, 0.052),
    },
    {
      id: "d10", title: "Tur gudang suku cadang Cikarang", productId: "pA", clusterSlug: "bts", pillar: "bts",
      authorId: "sari", status: "failed", version: 1, createdAt: at(-2, 9, 0), scheduledAt: at(0, 8, 0), origin: "manual", channel: "web",
      variants: [{ platform: "youtube", accountId: "yt", format: "Video 3 menit", body: "Tur singkat gudang suku cadang kami di Cikarang: bagaimana 4.000+ SKU disusun supaya pengiriman same-day bisa jalan.", hashtags: ["#gudang", "#behindthescenes"], media: { kind: "video", label: "Video 16:9 · 3:12" } }],
      approvals: [{ userId: "rina", decision: "approve", channel: "web", at: at(-1, 10, 0) }],
      history: [{ version: 1, at: at(-2, 9, 0), by: "sari", note: "Draf manual" }],
      error: "YouTube menolak upload: akses akun dicabut (401). Hubungkan ulang akun YouTube, lalu coba lagi.",
      attempts: 3,
    },
    {
      id: "d11", title: "Kenapa kami investasi di pelatihan teknisi", pillar: "insight",
      authorId: "budi", status: "published", version: 1, createdAt: at(-6, 20, 0), scheduledAt: at(-5, 7, 30), publishedAt: at(-5, 7, 30), origin: "chat", channel: "whatsapp",
      variants: [{ platform: "linkedin", accountId: "li-budi", format: "Teks", body: "Mesin bisa dibeli dalam sebulan. Teknisi yang paham mesin itu butuh bertahun-tahun.\n\nTahun ini kami menambah jam pelatihan untuk tim teknisi muda. Bukan karena tren, tapi karena pelanggan kami butuh orang yang bisa diajak berpikir, bukan sekadar mengganti suku cadang.", hashtags: ["#pelatihan", "#teknisi"], media: { kind: "none", label: "" } }],
      approvals: [{ userId: "budi", decision: "approve", channel: "whatsapp", at: at(-6, 20, 10) }],
      history: [{ version: 1, at: at(-6, 20, 0), by: "ai", note: "Draf dari pesan suara Pak Budi di WhatsApp" }],
      metrics: m(21400, 0.064),
    },
    {
      id: "d12", title: "Promo akhir tahun + isu UMK", productId: "pC", clusterSlug: "tenagakerja", pillar: "promo",
      authorId: "sari", status: "cancelled", version: 1, createdAt: at(-1, 13, 0), origin: "manual", channel: "web",
      variants: [{ platform: "instagram", accountId: "ig", format: "Feed", body: "Di tengah ramainya isu UMK, kami hadirkan promo APD akhir tahun...", hashtags: ["#promo"], media: { kind: "image", label: "Banner promo" } }],
      approvals: [{ userId: "budi", decision: "reject", note: "Jangan menumpang isu UMK. Promo boleh jalan tanpa kaitan ke isu itu.", channel: "whatsapp", at: at(-1, 14, 2) }],
      history: [{ version: 1, at: at(-1, 13, 0), by: "sari", note: "Draf manual" }],
      flags: ["Menyebut isu sensitif (ketenagakerjaan). Polia memberi risk flag."],
    },
    {
      id: "d13", title: "Kompresor variable speed vs fixed speed", productId: "pB", pillar: "edu",
      authorId: "rina", status: "drafting", version: 1, createdAt: at(0, 10, 15), origin: "manual", channel: "web",
      variants: [{ platform: "linkedin", accountId: "li-co", format: "Teks", body: "Kapan kompresor variable speed masuk akal, dan kapan tidak? Jawabannya tergantung pola pemakaian udara tekan di pabrikmu...", hashtags: ["#kompresor", "#udaratekan"], media: { kind: "none", label: "" } }],
      approvals: [],
      history: [{ version: 1, at: at(0, 10, 15), by: "rina", note: "Draf manual dimulai" }],
    },
    {
      id: "d14", title: "Tips memilih V-belt untuk conveyor", productId: "pA", pillar: "edu",
      authorId: "sari", status: "published", version: 1, createdAt: at(-9, 9, 0), scheduledAt: at(-7, 10, 0), publishedAt: at(-7, 10, 0), origin: "manual", channel: "web",
      variants: [{ platform: "instagram", accountId: "ig", format: "Carousel", body: "Salah pilih V-belt = conveyor cepat aus. 4 hal yang perlu dicek sebelum beli.", hashtags: ["#conveyor", "#maintenance"], media: { kind: "carousel", label: "Carousel 5 slide" } }],
      approvals: [{ userId: "rina", decision: "approve", channel: "web", at: at(-8, 15, 0) }],
      history: [{ version: 1, at: at(-9, 9, 0), by: "sari", note: "Draf manual" }],
      metrics: m(7120, 0.038),
    },
  ];
}

export interface Idea {
  id: string;
  title: string;
  angle: string;
  productId?: ProductId;
  clusterSlug?: string;
  pillar: string;
  platforms: string[];
  origin: "trend" | "ai" | "manual";
  score?: number;
  status: "backlog" | "planned" | "drafted" | "discarded";
  plannedAt?: string;
  createdBy: string;
}

export function seedIdeas(): Idea[] {
  return [
    { id: "i1", title: "Salah kaprah pakai APD #2: sarung tangan", angle: "Lanjutan seri, fokus sarung tangan anti-potong vs anti-panas", productId: "pC", clusterSlug: "k3", pillar: "edu", platforms: ["Instagram", "TikTok"], origin: "trend", score: 88, status: "backlog", createdBy: "ai" },
    { id: "i2", title: "Paket kesiapan operasional pabrik baru", angle: "Company Page: bundling bearing + APD + kontrak maintenance untuk pabrik baru", productId: "pA", clusterSlug: "kawasan", pillar: "promo", platforms: ["LinkedIn"], origin: "trend", score: 63, status: "backlog", createdBy: "ai" },
    { id: "i3", title: "ASMR: suara kompresor yang bocor", angle: "15 detik, bandingkan suara normal vs bocor", productId: "pB", clusterSlug: "bts", pillar: "bts", platforms: ["TikTok"], origin: "trend", score: 49, status: "backlog", createdBy: "ai" },
    { id: "i4", title: "Kalender kalibrasi 2027 untuk tim QA", angle: "Template kalender kalibrasi yang bisa diunduh", productId: "pD", pillar: "edu", platforms: ["LinkedIn"], origin: "ai", status: "backlog", createdBy: "ai" },
    { id: "i5", title: "Kenalan dengan tim gudang", angle: "Foto + cerita singkat 3 orang tim gudang", pillar: "bts", platforms: ["Instagram", "LinkedIn"], origin: "manual", status: "backlog", createdBy: "sari" },
    { id: "i6", title: "Downtime 1 jam itu mahal: hitung sendiri", angle: "Kalkulator sederhana biaya downtime (tanpa angka karangan)", productId: "pD", clusterSlug: "pdm", pillar: "edu", platforms: ["LinkedIn"], origin: "trend", score: 86, status: "planned", plannedAt: at(2, 9, 0), createdBy: "rina" },
  ];
}
