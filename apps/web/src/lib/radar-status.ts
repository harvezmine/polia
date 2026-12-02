import type { LiveTrends, RadarSourceStatus } from "./live-types";

export type SourceState = "ok" | "unconfigured" | "failed" | "offline" | "never";

/** Status satu sumber live. YouTube tanpa API key = "belum dikonfigurasi", bukan gagal. */
export function sourceState(live: LiveTrends, key: RadarSourceStatus["key"]): { state: SourceState; src?: RadarSourceStatus } {
  if (!live.configured) return { state: "offline" };
  const run = live.lastRun;
  if (!run) return { state: "never" };
  const src = run.sources.find((x) => x.key === key);
  if (!src) return { state: "never" };
  if (src.ok) return { state: "ok", src };
  if ((src.note ?? "").toUpperCase().includes("API_KEY")) return { state: "unconfigured", src };
  return { state: "failed", src };
}

export const STATE_LABEL: Record<SourceState, string> = {
  ok: "OK",
  unconfigured: "Belum dikonfigurasi",
  failed: "Gagal",
  offline: "Mode contoh",
  never: "Belum pernah jalan",
};

export const STATE_COLOR: Record<SourceState, string> = {
  ok: "var(--pos)",
  unconfigured: "var(--ink3)",
  failed: "var(--neg)",
  offline: "var(--ink3)",
  never: "var(--ink3)",
};

/** Run dianggap sehat bila semua sumber yang dikonfigurasi berhasil. */
export function runHealthy(live: LiveTrends): boolean {
  const run = live.lastRun;
  if (!run) return false;
  return run.sources.every((x) => x.ok || (x.note ?? "").toUpperCase().includes("API_KEY"));
}
