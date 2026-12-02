/**
 * Waktu demo selalu dihitung di zona Asia/Jakarta supaya hasil render server (Docker, UTC) dan browser sama.
 * Data mock memakai offset hari dari "hari ini" WIB, jadi kalender demo selalu menampilkan minggu berjalan.
 */

const TZ = "Asia/Jakarta";

/** YYYY-MM-DD hari ini di WIB. */
export function todayWIB(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function addDays(ymd: string, n: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

/** ISO untuk hari ke-n dari hari ini (WIB) pada jam:menit WIB. */
export function at(dayOffset: number, hh: number, mm = 0): string {
  const ymd = addDays(todayWIB(), dayOffset);
  return `${ymd}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00+07:00`;
}

/** Senin minggu berjalan (WIB) sebagai offset hari dari hari ini (0 atau negatif). */
export function mondayOffset(): number {
  const ymd = todayWIB();
  const [y, m, d] = ymd.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Minggu
  return dow === 0 ? -6 : 1 - dow;
}

export function ymdOf(iso: string): string {
  return todayWIB(new Date(iso));
}

/** Selisih hari kalender (WIB) antara iso dan hari ini. */
export function dayDiff(iso: string): number {
  const a = Date.parse(ymdOf(iso) + "T00:00:00Z");
  const b = Date.parse(todayWIB() + "T00:00:00Z");
  return Math.round((a - b) / 86400000);
}

export function fmtTime(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }): string {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, ...opts }).format(new Date(iso));
}

/** "Hari ini 09.00", "Besok 16.00", "Kemarin 14.20", "Kam, 5 Des 10.00". */
export function fmtWhen(iso: string): string {
  const dd = dayDiff(iso);
  const t = fmtTime(iso);
  if (dd === 0) return `Hari ini ${t}`;
  if (dd === 1) return `Besok ${t}`;
  if (dd === -1) return `Kemarin ${t}`;
  return `${fmtDate(iso, { weekday: "short", day: "numeric", month: "short" })} ${t}`;
}

export function fmtDateTime(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export const DAY_NAMES = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function fmtNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(".", ",") + " jt";
  if (n >= 10_000) return Math.round(n / 1000) + " rb";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(".", ",") + " rb";
  return String(n);
}

export function pct(n: number, digits = 1): string {
  return n.toFixed(digits).replace(".", ",") + "%";
}
