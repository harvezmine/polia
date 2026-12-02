import type { ClusterSlug } from "../live-types";
import type { ProductId } from "./brand";

export type PlatKey = "news" | "yt" | "tt" | "ig" | "li";
export type Sent = 1 | 0 | -1;

export const LIME = "#C6F432";
export const SENT_COLOR: Record<string, string> = { "1": "#34D399", "0": "#7C8AA5", "-1": "#F87171" };
export const SENT_NAME: Record<string, string> = { "1": "Positif", "0": "Netral", "-1": "Negatif" };

/** live: sumber yang ditarik n8n (Trend Radar). Lainnya masih data contoh. */
export const PLAT: Record<PlatKey, { n: string; c: string; live: boolean }> = {
  news: { n: "Berita", c: "#E2E8F0", live: true },
  yt: { n: "YouTube", c: "#FF5C5C", live: true },
  tt: { n: "TikTok", c: "#2CF0EA", live: false },
  ig: { n: "Instagram", c: "#F472B6", live: false },
  li: { n: "LinkedIn", c: "#60A5FA", live: false },
};

export interface Cluster {
  id: number;
  slug: ClusterSlug;
  name: string;
  color: string;
  growth: string;
  age: string;
  sent: [number, number, number];
  mix: Partial<Record<PlatKey, number>>;
  narr: string;
  sensitive?: boolean;
  /** kata pemicu untuk menempelkan sinyal live ke topik klaster */
  terms: string[];
}

/** Warna klaster: palet kategorikal tervalidasi (urutan cincin peta lolos cek CVD & normal-vision di permukaan gelap). */
export const CLUSTERS: Cluster[] = [
  {
    id: 0, slug: "energi", name: "Efisiensi energi pabrik", color: "#338CED", growth: "+184%", age: "2 hari", sent: [48, 37, 15],
    mix: { news: 0.4, li: 0.25, yt: 0.2, tt: 0.15 },
    narr: "Percakapan soal biaya listrik industri dan target efisiensi energi naik tajam dalam 2 hari. Berita bisnis membahas tarif dan PLTS atap, LinkedIn ramai soal audit energi, dan video pendek mengangkat kebocoran udara tekan sebagai “pemborosan tersembunyi”.",
    terms: ["listrik", "energi", "plts", "surya", "karbon", "hemat", "efisiensi", "kompresor", "udara tekan"],
  },
  {
    id: 1, slug: "k3", name: "K3 & budaya zero accident", color: "#E76624", growth: "+96%", age: "5 hari", sent: [52, 28, 20],
    mix: { tt: 0.35, ig: 0.25, news: 0.25, li: 0.15 },
    narr: "Momentum kampanye K3 dan target zero accident di kawasan industri. Konten safety talk pendek di TikTok dan Instagram mendapat interaksi tinggi; berita kecelakaan kerja memicu sentimen negatif.",
    terms: ["k3", "keselamatan", "kecelakaan", "apd", "zero accident", "smk3", "safety"],
  },
  {
    id: 2, slug: "pdm", name: "Predictive maintenance", color: "#00A888", growth: "+61%", age: "9 hari", sent: [61, 33, 6],
    mix: { li: 0.45, yt: 0.3, news: 0.25 },
    narr: "Diskusi industri 4.0 bergeser ke hal yang lebih praktis: sensor getaran, biaya downtime, dan perawatan berbasis data. Audiens LinkedIn (plant manager, engineer) paling aktif.",
    terms: ["maintenance", "perawatan", "downtime", "sensor", "4.0", "otomasi", "digital", "ai", "robot", "mesin"],
  },
  {
    id: 3, slug: "kawasan", name: "Ekspansi kawasan industri", color: "#D28E05", growth: "+42%", age: "3 hari", sent: [55, 40, 5],
    mix: { news: 0.7, li: 0.3 },
    narr: "Berita ekspansi dan relokasi pabrik ke kawasan industri di koridor timur Jakarta. Pabrik baru berarti calon pembeli baru yang sedang mencari vendor.",
    terms: ["kawasan", "cikarang", "bekasi", "relokasi", "investasi", "pabrik baru", "groundbreaking", "ekspansi"],
  },
  {
    id: 4, slug: "bts", name: "Format “behind the scenes” pabrik", color: "#9887EF", growth: "+210%", age: "6 hari", sent: [71, 25, 4],
    mix: { tt: 0.5, ig: 0.3, yt: 0.2 },
    narr: "Ini bukan topik, tapi format: video “day in the life” engineer, tur pabrik, dan ASMR mesin sedang naik di TikTok dan Reels. Bisa dipakai untuk hampir semua produk.",
    terms: ["day in the life", "tour", "tur", "vlog", "engineer", "teknisi", "asmr", "behind"],
  },
  {
    id: 5, slug: "tenagakerja", name: "Isu upah & tenaga kerja", color: "#E24D8B", growth: "+75%", age: "1 hari", sent: [9, 31, 60], sensitive: true,
    mix: { news: 0.7, tt: 0.15, li: 0.15 },
    narr: "Isu UMK dan PHK sektor manufaktur. Sentimen dominan negatif dan sensitif secara sosial-politik. Polia menandai klaster ini dan tidak menyarankan konten promosi yang menumpang isu ini.",
    terms: ["umk", "upah", "buruh", "phk", "pekerja", "demo", "mogok", "vokasi", "sertifikasi"],
  },
];

export const clusterBySlug = (s: string) => CLUSTERS.find((c) => c.slug === s) ?? null;

export interface Keyword {
  id: string;
  label: string;
  k: number;
  p: PlatKey;
  s: Sent;
  w: number;
  g: string;
}

const KW_RAW: [string, string, number, PlatKey, Sent, number, string][] = [
  ["k0a", "tarif listrik industri", 0, "news", -1, 8, "+120%"], ["k0b", "efisiensi energi", 0, "li", 1, 9, "+88%"], ["k0c", "kebocoran udara tekan", 0, "yt", 0, 7, "+310%"],
  ["k0d", "PLTS atap pabrik", 0, "news", 1, 6, "+64%"], ["k0e", "audit energi", 0, "li", 1, 5, "+72%"], ["k0f", "#hematlistrik", 0, "tt", 0, 5, "+190%"], ["k0g", "pajak karbon", 0, "news", -1, 4, "+40%"],
  ["k1a", "bulan K3", 1, "news", 1, 8, "+150%"], ["k1b", "zero accident", 1, "li", 1, 7, "+60%"], ["k1c", "safety talk", 1, "tt", 1, 7, "+220%"],
  ["k1d", "APD standar SNI", 1, "ig", 0, 6, "+85%"], ["k1e", "kecelakaan kerja", 1, "news", -1, 6, "+45%"], ["k1f", "#safetyfirst", 1, "ig", 1, 5, "+30%"], ["k1g", "SMK3", 1, "li", 0, 4, "+25%"],
  ["k2a", "predictive maintenance", 2, "li", 1, 9, "+70%"], ["k2b", "downtime mesin", 2, "li", -1, 7, "+55%"], ["k2c", "sensor getaran IoT", 2, "yt", 0, 6, "+48%"],
  ["k2d", "industri 4.0", 2, "news", 0, 6, "+20%"], ["k2e", "AI di manufaktur", 2, "li", 1, 5, "+95%"], ["k2f", "bunyi bearing rusak", 2, "yt", 0, 4, "+130%"],
  ["k3a", "kawasan industri Cikarang", 3, "news", 1, 8, "+52%"], ["k3b", "relokasi pabrik", 3, "news", 0, 7, "+66%"], ["k3c", "investasi kendaraan listrik", 3, "news", 1, 6, "+38%"],
  ["k3d", "pabrik baru", 3, "li", 1, 5, "+41%"], ["k3e", "groundbreaking", 3, "news", 1, 4, "+30%"],
  ["k4a", "day in the life engineer", 4, "tt", 1, 9, "+260%"], ["k4b", "ASMR mesin pabrik", 4, "tt", 1, 7, "+340%"], ["k4c", "tour pabrik", 4, "yt", 1, 6, "+90%"],
  ["k4d", "#anakteknik", 4, "tt", 1, 6, "+175%"], ["k4e", "before–after perawatan", 4, "ig", 1, 5, "+120%"],
  ["k5a", "UMK 2027", 5, "news", -1, 8, "+140%"], ["k5b", "PHK manufaktur", 5, "news", -1, 7, "+80%"], ["k5c", "aksi buruh", 5, "news", -1, 5, "+60%"], ["k5d", "sertifikasi teknisi", 5, "li", 1, 4, "+35%"],
];

export const KEYWORDS: Keyword[] = KW_RAW.map(([id, label, k, p, s, w, g]) => ({ id, label, k, p, s, w, g }));

export const BRIDGES: [string, string][] = [
  ["k0b", "k2a"], ["k0c", "k2c"], ["k1e", "k2b"], ["k3a", "k5a"], ["k3d", "k1a"], ["k4a", "k1c"],
  ["k2f", "k4b"], ["k0d", "k3c"], ["k5d", "k2e"], ["k4c", "k3d"], ["k1d", "k4e"],
];

export const SCORE: Record<number, Record<ProductId, number>> = {
  0: { pA: 34, pB: 91, pC: 12, pD: 64 },
  1: { pA: 18, pB: 22, pC: 88, pD: 52 },
  2: { pA: 72, pB: 41, pC: 15, pD: 86 },
  3: { pA: 63, pB: 58, pC: 55, pD: 47 },
  4: { pA: 57, pB: 49, pC: 61, pD: 66 },
  5: { pA: 8, pB: 6, pC: 21, pD: 14 },
};

export interface Opportunity {
  why: string;
  src: string;
  angle: string;
  plat: string[];
  risk: string[];
  pillar: string;
}

export const OPP: Record<string, Opportunity> = {
  "0-pB": { why: "Kebocoran udara tekan sedang naik sebagai topik “pemborosan tersembunyi”, dan itu persis keunggulan produk Pneumatik.", src: "Deteksi kebocoran udara tekan", angle: "Carousel LinkedIn: “3 tanda sistem udara tekan pabrikmu boros listrik” + ajakan cek kebocoran.", plat: ["LinkedIn", "TikTok"], risk: [], pillar: "edu" },
  "0-pD": { why: "Audit energi biasanya dimulai dari kondisi mesin; jasa kalibrasi bisa diposisikan sebagai langkah pertama.", src: "Kalibrasi bersertifikat", angle: "Video pendek teknisi mengecek kebocoran, format sebelum–sesudah.", plat: ["TikTok", "Instagram"], risk: [], pillar: "bts" },
  "1-pC": { why: "Percakapan K3 sedang mencari panduan APD yang benar, dan produk APD tercatat berstandar SNI dengan layanan pelatihan.", src: "APD berstandar SNI · Pelatihan pemakaian APD", angle: "Seri 30 detik “Salah kaprah pakai APD” di TikTok/Reels + checklist PDF di LinkedIn.", plat: ["TikTok", "Instagram", "LinkedIn"], risk: ["Jangan menyinggung kasus kecelakaan atau korban tertentu."], pillar: "edu" },
  "1-pD": { why: "Mesin yang terawat menurunkan risiko insiden, jadi angle K3 bisa dipakai untuk jasa maintenance.", src: "Kontrak preventive maintenance", angle: "Post LinkedIn: hubungan jadwal maintenance dengan keselamatan kerja.", plat: ["LinkedIn"], risk: [], pillar: "insight" },
  "2-pD": { why: "Keluhan soal downtime sedang ramai, dan kontrak preventive maintenance langsung menjawabnya.", src: "Kontrak preventive maintenance", angle: "Studi kasus: “Downtime turun setelah jadwal kalibrasi rutin”. Angka hasilnya diisi dari data klien, AI tidak boleh mengarang.", plat: ["LinkedIn", "YouTube"], risk: ["Butuh data studi kasus asli dari klien sebelum draf dibuat."], pillar: "proof" },
  "2-pA": { why: "Bearing adalah komponen pertama yang dipantau sensor getaran; tren ini membuka edukasi soal tanda kerusakan bearing.", src: "Stok bearing merek global", angle: "Video edukasi “Bunyi bearing yang wajib kamu waspadai” (ASMR + penjelasan teknisi).", plat: ["YouTube", "TikTok"], risk: [], pillar: "edu" },
  "3-pA": { why: "Pabrik baru butuh pemasok komponen sejak tahap commissioning; pengiriman same-day jadi pembeda.", src: "Pengiriman same-day area Cikarang", angle: "Post Company Page: “Siap operasi di kawasan industri? Ini checklist suku cadang hari pertama.”", plat: ["LinkedIn"], risk: [], pillar: "insight" },
  "3-pB": { why: "Pabrik baru sedang memilih sistem utilitas, momen tepat untuk mengangkat kompresor hemat energi.", src: "Kompresor variable speed", angle: "Artikel LinkedIn: biaya utilitas jangka panjang untuk pabrik baru.", plat: ["LinkedIn"], risk: [], pillar: "insight" },
  "3-pC": { why: "Fase konstruksi dan commissioning butuh APD dalam jumlah besar.", src: "Paket APD untuk kontraktor", angle: "Penawaran paket APD untuk kontraktor dan pabrik baru.", plat: ["LinkedIn"], risk: [], pillar: "promo" },
  "3-pD": { why: "Pabrik baru akan butuh kontrak maintenance setelah mesin mulai beroperasi; relevan tapi belum mendesak.", src: "Kontrak preventive maintenance", angle: "Simpan sebagai ide untuk kuartal depan.", plat: ["LinkedIn"], risk: [], pillar: "insight" },
  "4-pD": { why: "Format behind-the-scenes paling natural untuk tim teknisi lapangan.", src: "Teknisi siaga 24 jam", angle: "Seri mingguan “Sehari bersama teknisi” di TikTok dan Reels.", plat: ["TikTok", "Instagram"], risk: ["Pastikan tidak ada dokumen, layar, atau mesin milik klien yang terlihat jelas di video."], pillar: "bts" },
  "4-pC": { why: "Video kerja di lapangan sekaligus memperlihatkan pemakaian APD yang benar.", src: "APD berstandar SNI", angle: "“Get ready with me” versi teknisi: pakai APD lengkap sebelum masuk area produksi.", plat: ["TikTok", "Instagram"], risk: [], pillar: "bts" },
  "4-pA": { why: "ASMR mesin berputar cocok untuk memperlihatkan bearing yang sehat vs rusak.", src: "Stok bearing merek global", angle: "ASMR “suara bearing sehat vs rusak” 15 detik.", plat: ["TikTok"], risk: [], pillar: "edu" },
  "4-pB": { why: "Format bisa dipakai, tapi produk pneumatik kurang visual dibanding mesin yang bergerak.", src: "Kompresor variable speed", angle: "Close-up sistem udara tekan dengan suara mesin.", plat: ["TikTok"], risk: [], pillar: "bts" },
};

/** Status sumber data contoh (selain Google News & YouTube yang live). */
export const MOCK_SOURCES = [
  { key: "li", label: "Sinyal LinkedIn industri", ok: true, note: "OK" },
  { key: "ig", label: "Hashtag Instagram", ok: true, note: "OK" },
  { key: "tt", label: "TikTok Creative Center", ok: false, note: "Gagal · coba ulang 07:00" },
];

/** Contoh judul sinyal untuk platform non-live, per klaster. */
export const SAMPLE_SIGNALS: Record<number, string[]> = {
  0: ["Cara cek kebocoran udara tekan pakai air sabun", "Tagihan listrik pabrik naik, apa yang bisa dihemat?", "Audit energi: mulai dari kompresor", "PLTS atap untuk gudang: worth it?"],
  1: ["Safety talk 60 detik sebelum shift pagi", "Salah kaprah pakai helm proyek", "Checklist APD area produksi", "Kampanye bulan K3 di kawasan industri"],
  2: ["Sensor getaran murah untuk motor listrik", "Berapa biaya downtime 1 jam?", "Predictive maintenance tanpa tim data", "Bunyi bearing rusak: kenali sejak awal"],
  3: ["Pabrik baru di koridor timur mulai rekrut", "Relokasi pabrik ke Jawa Barat berlanjut", "Groundbreaking pabrik komponen EV", "Kawasan industri siapkan lahan tambahan"],
  4: ["Day in the life: maintenance engineer shift malam", "ASMR mesin CNC 30 detik", "Tur gudang suku cadang", "Before–after overhaul gearbox"],
  5: ["Penetapan UMK 2027 di Jawa Barat", "Gelombang PHK sektor padat karya", "Program vokasi teknisi industri", "Sertifikasi kompetensi teknisi"],
};
