/**
 * Sesi demo: tanpa password. Login menyimpan id user demo di cookie; role diambil dari daftar user demo.
 * Tidak ada data asli di belakangnya, jadi cookie ini hanya menentukan tampilan dan tombol yang aktif.
 */

export const SESSION_COOKIE = "polia_demo_user";

export type Role = "admin" | "approver" | "contributor" | "viewer";

export interface DemoUser {
  id: "rina" | "budi" | "sari" | "dimas";
  name: string;
  title: string;
  role: Role;
  initials: string;
  color: string;
  /** Punya profil LinkedIn pribadi yang terhubung (hanya pemiliknya yang bisa approve posting ke profil itu). */
  personalProfile?: string;
}

export const DEMO_USERS: DemoUser[] = [
  { id: "rina", name: "Rina Kartika", title: "Marketing Manager", role: "admin", initials: "RK", color: "#5B4CF5" },
  { id: "budi", name: "Pak Budi Santoso", title: "Direktur Operasional", role: "approver", initials: "BS", color: "#0EA5A4", personalProfile: "LinkedIn · Budi Santoso" },
  { id: "sari", name: "Sari Wulandari", title: "Staf Social Media", role: "contributor", initials: "SW", color: "#E1306C" },
  { id: "dimas", name: "Dimas Pratama", title: "Sales Engineer", role: "viewer", initials: "DP", color: "#D97706" },
];

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  approver: "Approver",
  contributor: "Contributor",
  viewer: "Viewer",
};

export const ROLE_DESC: Record<Role, string> = {
  admin: "Kelola semuanya, approve posting akun perusahaan",
  approver: "Approve posting perusahaan & profil LinkedIn pribadinya",
  contributor: "Kirim materi, buat draf, isi kalender. Tidak bisa approve",
  viewer: "Hanya melihat dashboard dan menerima ringkasan",
};

export function findUser(id: string | undefined | null): DemoUser | null {
  return DEMO_USERS.find((u) => u.id === id) ?? null;
}

/** Izin per aksi, mengikuti matriks role di brief §5. */
export const can = {
  createDraft: (r: Role) => r !== "viewer",
  manageProducts: (r: Role) => r === "admin",
  curateTrends: (r: Role) => r !== "viewer",
  approveCompany: (r: Role) => r === "admin" || r === "approver",
  connectCompanyAccount: (r: Role) => r === "admin",
  manageMembers: (r: Role) => r === "admin",
  runRadar: (r: Role) => r === "admin",
};
