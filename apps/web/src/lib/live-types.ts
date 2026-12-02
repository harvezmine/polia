/**
 * Kontrak data Trend Radar live (n8n → Polia → dashboard).
 * n8n mengirim hasil radar ke POST /api/internal/trends; dashboard membaca lewat getLiveTrends() di lib/db.ts.
 */

/** Slug klaster, sama dengan `slug` di lib/mock/trends.ts dan kueri di workflow n8n. */
export type ClusterSlug = "energi" | "k3" | "pdm" | "kawasan" | "bts" | "tenagakerja";

export const CLUSTER_SLUGS: readonly ClusterSlug[] = ["energi", "k3", "pdm", "kawasan", "bts", "tenagakerja"];

/** Sumber yang benar-benar ditarik n8n. Platform lain (TikTok, Instagram, LinkedIn) masih data contoh. */
export type LiveSource = "news" | "yt";

export interface LiveItem {
  id: string;
  source: LiveSource;
  cluster: ClusterSlug;
  title: string;
  url: string;
  publisher: string | null;
  publishedAt: string | null; // ISO
  fetchedAt: string; // ISO
}

export interface RadarSourceStatus {
  key: "gnews" | "youtube";
  label: string;
  ok: boolean;
  count: number;
  note?: string;
}

export interface RadarRun {
  runId: string;
  trigger: "schedule" | "manual";
  startedAt: string; // ISO
  finishedAt: string | null; // ISO
  status: "ok" | "partial" | "failed";
  itemCount: number;
  sources: RadarSourceStatus[];
}

export interface LiveTrends {
  /** false bila DATABASE_URL kosong atau DB tidak bisa dihubungi: dashboard memakai data contoh saja. */
  configured: boolean;
  items: LiveItem[];
  lastRun: RadarRun | null;
  runs: RadarRun[];
}

/** Payload yang dikirim workflow n8n ke POST /api/internal/trends. */
export interface RadarPayload {
  run_id: string;
  trigger: "schedule" | "manual";
  started_at: string;
  finished_at?: string;
  items: {
    source: LiveSource;
    cluster: ClusterSlug;
    title: string;
    url: string;
    publisher?: string | null;
    published_at?: string | null;
  }[];
  sources: RadarSourceStatus[];
}
