/**
 * Penyimpanan Trend Radar live (server-only: jangan diimpor dari komponen client).
 *
 * n8n mengirim hasil radar ke POST /api/internal/trends → saveRadarRun().
 * Dashboard membaca lewat getLiveTrends(), yang tidak pernah melempar error: kalau DATABASE_URL kosong atau DB
 * tidak bisa dihubungi, hasilnya { configured: false } dan dashboard memakai data contoh saja.
 */
import postgres from "postgres";
import type { ClusterSlug, LiveItem, LiveSource, LiveTrends, RadarPayload, RadarRun, RadarSourceStatus } from "./live-types";

type Sql = ReturnType<typeof postgres>;

const globalForDb = globalThis as unknown as {
  __poliaSql?: Sql;
  __poliaSchema?: Promise<void>;
  __poliaDbErrorLogged?: boolean;
};

function getSql(): Sql | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!globalForDb.__poliaSql) {
    globalForDb.__poliaSql = postgres(url, {
      max: 5,
      idle_timeout: 30,
      connect_timeout: 5,
      onnotice: () => {},
    });
  }
  return globalForDb.__poliaSql;
}

export async function ensureSchema(): Promise<void> {
  const sql = getSql();
  if (!sql) throw new Error("DATABASE_URL belum diisi");
  if (!globalForDb.__poliaSchema) {
    globalForDb.__poliaSchema = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS trend_runs (
          run_id      text PRIMARY KEY,
          trigger     text NOT NULL,
          started_at  timestamptz NOT NULL,
          finished_at timestamptz,
          status      text NOT NULL,
          item_count  integer NOT NULL DEFAULT 0,
          sources     jsonb NOT NULL DEFAULT '[]'::jsonb,
          received_at timestamptz NOT NULL DEFAULT now()
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS trend_items (
          id           bigserial PRIMARY KEY,
          url          text NOT NULL UNIQUE,
          source       text NOT NULL,
          cluster      text NOT NULL,
          title        text NOT NULL,
          publisher    text,
          published_at timestamptz,
          fetched_at   timestamptz NOT NULL DEFAULT now(),
          run_id       text
        )`;
      await sql`CREATE INDEX IF NOT EXISTS trend_items_recent ON trend_items ((coalesce(published_at, fetched_at)) DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS trend_runs_started ON trend_runs (started_at DESC)`;
    })().catch((err) => {
      globalForDb.__poliaSchema = undefined; // coba lagi di panggilan berikutnya
      throw err;
    });
  }
  await globalForDb.__poliaSchema;
}

const EMPTY: LiveTrends = { configured: false, items: [], lastRun: null, runs: [] };

function iso(v: unknown): string | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

interface RunRow {
  run_id: string;
  trigger: string;
  started_at: Date;
  finished_at: Date | null;
  status: string;
  item_count: number;
  sources: RadarSourceStatus[] | string;
}

function toRun(r: RunRow): RadarRun {
  const sources = typeof r.sources === "string" ? (JSON.parse(r.sources) as RadarSourceStatus[]) : r.sources;
  return {
    runId: r.run_id,
    trigger: r.trigger === "manual" ? "manual" : "schedule",
    startedAt: iso(r.started_at) ?? new Date(0).toISOString(),
    finishedAt: iso(r.finished_at),
    status: r.status === "ok" || r.status === "partial" ? r.status : "failed",
    itemCount: r.item_count,
    sources: Array.isArray(sources) ? sources : [],
  };
}

export async function getLiveTrends(opts: { hours?: number; limit?: number } = {}): Promise<LiveTrends> {
  const hours = opts.hours ?? 72;
  const limit = opts.limit ?? 300;
  const sql = getSql();
  if (!sql) return EMPTY;
  try {
    await ensureSchema();
    const [itemRows, runRows] = await Promise.all([
      sql<
        { id: string; source: string; cluster: string; title: string; url: string; publisher: string | null; published_at: Date | null; fetched_at: Date }[]
      >`
        SELECT id::text AS id, source, cluster, title, url, publisher, published_at, fetched_at
        FROM trend_items
        WHERE coalesce(published_at, fetched_at) > now() - make_interval(hours => ${hours})
        ORDER BY coalesce(published_at, fetched_at) DESC
        LIMIT ${limit}`,
      sql<RunRow[]>`
        SELECT run_id, trigger, started_at, finished_at, status, item_count, sources
        FROM trend_runs ORDER BY started_at DESC LIMIT 10`,
    ]);
    const items: LiveItem[] = itemRows.map((r) => ({
      id: r.id,
      source: r.source as LiveSource,
      cluster: r.cluster as ClusterSlug,
      title: r.title,
      url: r.url,
      publisher: r.publisher,
      publishedAt: iso(r.published_at),
      fetchedAt: iso(r.fetched_at) ?? new Date().toISOString(),
    }));
    const runs = runRows.map(toRun);
    return { configured: true, items, lastRun: runs[0] ?? null, runs };
  } catch (err) {
    if (!globalForDb.__poliaDbErrorLogged) {
      globalForDb.__poliaDbErrorLogged = true;
      console.error("[polia] DB tidak bisa dibaca, dashboard memakai data contoh:", (err as Error).message);
    }
    return EMPTY;
  }
}

export async function saveRadarRun(p: RadarPayload): Promise<{ inserted: number; updated: number }> {
  const sql = getSql();
  if (!sql) throw new Error("DATABASE_URL belum diisi");
  await ensureSchema();

  const okCount = p.sources.filter((s) => s.ok).length;
  const status = p.sources.length > 0 && okCount === p.sources.length ? "ok" : okCount > 0 ? "partial" : "failed";

  let inserted = 0;
  let updated = 0;
  await sql.begin(async (tx) => {
    for (const it of p.items) {
      const rows = await tx<{ inserted: boolean }[]>`
        INSERT INTO trend_items (url, source, cluster, title, publisher, published_at, fetched_at, run_id)
        VALUES (${it.url}, ${it.source}, ${it.cluster}, ${it.title}, ${it.publisher ?? null},
                ${it.published_at ? new Date(it.published_at) : null}, now(), ${p.run_id})
        ON CONFLICT (url) DO UPDATE SET
          title = EXCLUDED.title,
          cluster = EXCLUDED.cluster,
          publisher = coalesce(EXCLUDED.publisher, trend_items.publisher),
          published_at = coalesce(EXCLUDED.published_at, trend_items.published_at),
          fetched_at = now(),
          run_id = EXCLUDED.run_id
        RETURNING (xmax = 0) AS inserted`;
      if (rows[0]?.inserted) inserted++;
      else updated++;
    }
    await tx`
      INSERT INTO trend_runs (run_id, trigger, started_at, finished_at, status, item_count, sources)
      VALUES (${p.run_id}, ${p.trigger}, ${new Date(p.started_at)},
              ${p.finished_at ? new Date(p.finished_at) : new Date()}, ${status}, ${p.items.length},
              ${tx.json(JSON.parse(JSON.stringify(p.sources)))})
      ON CONFLICT (run_id) DO UPDATE SET
        finished_at = EXCLUDED.finished_at, status = EXCLUDED.status,
        item_count = EXCLUDED.item_count, sources = EXCLUDED.sources, received_at = now()`;
  });
  return { inserted, updated };
}

export async function lastRunStartedAt(): Promise<Date | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureSchema();
  const rows = await sql<{ started_at: Date }[]>`SELECT started_at FROM trend_runs ORDER BY started_at DESC LIMIT 1`;
  return rows[0]?.started_at ?? null;
}
