/** Brand demo fiktif. Semua nama, produk, dan angka di sini karangan untuk demo. */

export const ORG = {
  name: "PT Sentra Presisi Teknik",
  short: "Sentra Presisi",
  handle: "sentrapresisi",
  city: "Cikarang, Bekasi",
  niche: "Manufaktur & Industri",
  plan: "Growth",
  website: "sentrapresisi.example",
  founded: 2011,
  employees: "120 karyawan",
};

export type ProductId = "pA" | "pB" | "pC" | "pD";

export interface Product {
  id: ProductId;
  name: string;
  short: string;
  category: string;
  description: string;
  usp: string[];
  targetMarkets: string[];
  priceRange: string;
  forbiddenClaims: string[];
  urls: string[];
  color: string;
  status: "aktif" | "draf";
  posts30d: number;
}

export const PRODUCTS: Product[] = [
  {
    id: "pA", name: "Bearing & Transmisi", short: "Bearing", category: "Komponen mekanik",
    description: "Distribusi bearing, gearbox, dan komponen transmisi untuk lini produksi otomotif, makanan-minuman, dan kemasan.",
    usp: ["Stok bearing merek global", "Pengiriman same-day area Cikarang", "Konsultasi pemilihan bearing gratis"],
    targetMarkets: ["Maintenance Engineer", "Procurement pabrik"],
    priceRange: "Rp 150 rb – 25 jt per unit", forbiddenClaims: ["Jangan menyebut 'termurah'", "Jangan menjanjikan umur pakai tertentu"],
    urls: ["sentrapresisi.example/bearing"], color: "#60A5FA", status: "aktif", posts30d: 4,
  },
  {
    id: "pB", name: "Pneumatik & Kompresor Hemat Energi", short: "Pneumatik", category: "Sistem utilitas",
    description: "Kompresor variable speed, sistem udara tekan, dan layanan deteksi kebocoran untuk menurunkan konsumsi listrik pabrik.",
    usp: ["Deteksi kebocoran udara tekan", "Kompresor variable speed", "Laporan audit udara tekan"],
    targetMarkets: ["Plant Manager", "Maintenance Engineer"],
    priceRange: "Proyek Rp 40 jt – 1,2 M", forbiddenClaims: ["Angka penghematan hanya dari laporan audit klien", "Jangan menyebut merek kompetitor"],
    urls: ["sentrapresisi.example/pneumatik"], color: "#2DD4BF", status: "aktif", posts30d: 6,
  },
  {
    id: "pC", name: "APD & Peralatan K3", short: "APD K3", category: "Keselamatan kerja",
    description: "Alat pelindung diri berstandar SNI dan pelatihan pemakaian APD untuk area produksi dan konstruksi.",
    usp: ["APD berstandar SNI", "Pelatihan pemakaian APD", "Paket APD untuk kontraktor"],
    targetMarkets: ["HSE Officer", "Procurement pabrik"],
    priceRange: "Rp 35 rb – 4 jt per item", forbiddenClaims: ["Jangan menjanjikan 'nol kecelakaan'", "Jangan menyinggung kasus kecelakaan nyata"],
    urls: ["sentrapresisi.example/apd"], color: "#FBBF24", status: "aktif", posts30d: 5,
  },
  {
    id: "pD", name: "Jasa Maintenance & Kalibrasi", short: "Maintenance", category: "Layanan teknis",
    description: "Kontrak preventive maintenance dan kalibrasi alat ukur bersertifikat untuk pabrik di koridor timur Jakarta.",
    usp: ["Kalibrasi bersertifikat", "Kontrak preventive maintenance", "Teknisi siaga 24 jam"],
    targetMarkets: ["Plant Manager", "Maintenance Engineer"],
    priceRange: "Kontrak Rp 8 jt – 120 jt per bulan", forbiddenClaims: ["Angka penurunan downtime wajib dari data klien", "Nama klien hanya dengan izin tertulis"],
    urls: ["sentrapresisi.example/maintenance"], color: "#A78BFA", status: "aktif", posts30d: 7,
  },
];

export const productById = (id: string | undefined | null) => PRODUCTS.find((p) => p.id === id) ?? null;

export const BRAND = {
  brief:
    "PT Sentra Presisi Teknik adalah mitra teknis pabrik di Cikarang dan sekitarnya: menyediakan komponen, sistem udara tekan hemat energi, APD, dan jasa maintenance. Brand ingin dikenal sebagai 'teknisi yang bisa diajak mikir', bukan sekadar penjual barang. Konten harus edukatif, praktis, dan berbasis data lapangan. Audiens utama adalah plant manager, maintenance engineer, HSE officer, dan tim procurement di kawasan industri.",
  tone: ["Praktis & to the point", "Teknis tapi mudah dipahami", "Percaya diri tanpa melebih-lebihkan", "Bahasa Indonesia baku santai"],
  doNotSay: ["termurah", "pasti hemat X%", "nol kecelakaan dijamin", "nama klien tanpa izin", "menyinggung kompetitor", "menumpang isu politik/ketenagakerjaan"],
  sources: [
    { url: "sentrapresisi.example", kind: "Website", status: "diproses", pages: 18, at: -3 },
    { url: "linkedin.com/company/sentrapresisi", kind: "LinkedIn", status: "diproses", pages: 42, at: -3 },
    { url: "instagram.com/sentrapresisi", kind: "Instagram", status: "diproses", pages: 61, at: -3 },
    { url: "Company profile 2026.pdf", kind: "Dokumen", status: "diproses", pages: 24, at: -2 },
  ],
};

export interface Persona {
  id: string;
  name: string;
  role: string;
  pains: string[];
  platforms: string[];
  share: number;
}

export const PERSONAS: Persona[] = [
  { id: "ps1", name: "Plant Manager", role: "Pengambil keputusan anggaran", pains: ["Biaya listrik naik", "Target efisiensi dari kantor pusat", "Downtime lini produksi"], platforms: ["LinkedIn"], share: 30 },
  { id: "ps2", name: "Maintenance Engineer", role: "Pengguna & perekomendasi teknis", pains: ["Kerusakan mendadak", "Stok suku cadang", "Jadwal kalibrasi"], platforms: ["LinkedIn", "YouTube"], share: 28 },
  { id: "ps3", name: "HSE Officer", role: "Penanggung jawab K3", pains: ["Audit SMK3", "Kepatuhan pemakaian APD", "Pelatihan karyawan baru"], platforms: ["LinkedIn", "Instagram"], share: 18 },
  { id: "ps4", name: "Procurement", role: "Pembeli", pains: ["Vendor yang responsif", "Harga & lead time", "Dokumen lengkap"], platforms: ["LinkedIn"], share: 14 },
  { id: "ps5", name: "Teknisi muda", role: "Calon talent & pemberi pengaruh", pains: ["Belajar skill baru", "Karier di industri"], platforms: ["TikTok", "Instagram"], share: 10 },
];

export interface Pillar {
  id: string;
  name: string;
  target: number;
  color: string;
  desc: string;
}

export const PILLARS: Pillar[] = [
  { id: "edu", name: "Edukasi teknis", target: 40, color: "#5B4CF5", desc: "Tips, cara kerja, tanda kerusakan" },
  { id: "proof", name: "Bukti & studi kasus", target: 20, color: "#2DD4BF", desc: "Hasil di lapangan, testimoni (dengan izin)" },
  { id: "bts", name: "Behind the scenes", target: 20, color: "#F472B6", desc: "Tim, teknisi, gudang, proses kerja" },
  { id: "insight", name: "Tren & insight industri", target: 10, color: "#60A5FA", desc: "Regulasi, kawasan industri, teknologi" },
  { id: "promo", name: "Promo & penawaran", target: 10, color: "#F59E0B", desc: "Paket, event, penawaran terbatas" },
];

export const pillarById = (id: string) => PILLARS.find((p) => p.id === id) ?? PILLARS[0];
