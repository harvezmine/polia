export type Platform = "linkedin" | "instagram" | "facebook" | "tiktok" | "youtube" | "x";

export const PLATFORM_META: Record<Platform, { name: string; color: string; limit: number; formats: string[] }> = {
  linkedin: { name: "LinkedIn", color: "#0A66C2", limit: 3000, formats: ["Teks", "Gambar", "Carousel PDF", "Video"] },
  instagram: { name: "Instagram", color: "#E1306C", limit: 2200, formats: ["Feed", "Carousel", "Reels", "Story"] },
  facebook: { name: "Facebook", color: "#1877F2", limit: 63206, formats: ["Teks", "Gambar", "Video", "Reels"] },
  tiktok: { name: "TikTok", color: "#111111", limit: 2200, formats: ["Video", "Foto carousel"] },
  youtube: { name: "YouTube", color: "#FF0000", limit: 5000, formats: ["Video", "Shorts"] },
  x: { name: "X", color: "#111111", limit: 280, formats: ["Teks", "Gambar", "Video"] },
};

export type AccountStatus = "active" | "expiring" | "error" | "disconnected" | "review";

export interface SocialAccount {
  id: string;
  platform: Platform;
  name: string;
  handle: string;
  ownerType: "organization" | "person";
  ownerUserId?: string;
  via: "direct" | "aggregator";
  status: AccountStatus;
  statusNote?: string;
  expiresInDays?: number;
  followers?: number;
  scopes: string[];
  connectedBy?: string;
  connectedAt?: number; // offset hari
}

export const ACCOUNTS: SocialAccount[] = [
  { id: "li-co", platform: "linkedin", name: "PT Sentra Presisi Teknik", handle: "Company Page", ownerType: "organization", via: "direct", status: "expiring", expiresInDays: 5, statusNote: "Token habis dalam 5 hari. Hubungkan ulang supaya posting terjadwal tidak gagal.", followers: 4820, scopes: ["w_organization_social", "r_organization_social"], connectedBy: "rina", connectedAt: -55 },
  { id: "li-budi", platform: "linkedin", name: "Budi Santoso", handle: "Profil pribadi", ownerType: "person", ownerUserId: "budi", via: "direct", status: "active", expiresInDays: 41, followers: 2310, scopes: ["w_member_social"], connectedBy: "budi", connectedAt: -19 },
  { id: "ig", platform: "instagram", name: "@sentrapresisi", handle: "Akun Business", ownerType: "organization", via: "aggregator", status: "active", followers: 6140, scopes: ["publish", "insights"], connectedBy: "rina", connectedAt: -60 },
  { id: "fb", platform: "facebook", name: "Sentra Presisi Teknik", handle: "Facebook Page", ownerType: "organization", via: "aggregator", status: "active", followers: 2980, scopes: ["publish", "insights"], connectedBy: "rina", connectedAt: -60 },
  { id: "tt", platform: "tiktok", name: "@sentrapresisi", handle: "Akun Business", ownerType: "organization", via: "aggregator", status: "active", followers: 11800, scopes: ["video.publish"], connectedBy: "rina", connectedAt: -40 },
  { id: "yt", platform: "youtube", name: "Sentra Presisi Teknik", handle: "Channel", ownerType: "organization", via: "aggregator", status: "error", statusNote: "Akses dicabut dari Google (401). Hubungkan ulang untuk melanjutkan upload.", followers: 1460, scopes: ["youtube.upload"], connectedBy: "rina", connectedAt: -40 },
  { id: "x", platform: "x", name: "—", handle: "Belum terhubung", ownerType: "organization", via: "aggregator", status: "disconnected", scopes: [] },
];

export const accountById = (id: string) => ACCOUNTS.find((a) => a.id === id) ?? null;

export const CHAT_CHANNELS = [
  { id: "wa", kind: "WhatsApp", name: "Nomor Polia · +62 811-0000-1234", status: "active", members: 4, note: "Kirim materi, minta draf, approve lewat tombol. Biaya per pesan dicatat per tenant.", messages30d: 412, cost30d: "Rp 96.400" },
  { id: "tg", kind: "Telegram", name: "@PoliaAssistantBot", status: "active", members: 2, note: "Tanpa jendela 24 jam dan tanpa biaya per pesan. Approval lewat inline keyboard.", messages30d: 158, cost30d: "Rp 0" },
  { id: "email", kind: "Email", name: "digest@polia.example", status: "active", members: 4, note: "Hanya untuk digest mingguan dan laporan PDF.", messages30d: 16, cost30d: "Rp 0" },
];

export const PUBLISH_PROVIDERS = [
  { name: "LinkedIn API (langsung)", platforms: "LinkedIn pribadi & Company Page", status: "Share on LinkedIn aktif · Community Management API: review berjalan" },
  { name: "Aggregator posting", platforms: "Instagram, Facebook, TikTok, YouTube, X", status: "Aktif · menunggu audit API resmi tiap platform" },
];
