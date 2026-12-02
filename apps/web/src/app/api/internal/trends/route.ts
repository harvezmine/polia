/**
 * Endpoint internal untuk n8n: menerima hasil Trend Radar.
 * Hanya bisa dipanggil dengan header x-polia-key = POLIA_INTERNAL_KEY (dibagikan ke container n8n lewat .env).
 */
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { saveRadarRun } from "@/lib/db";
import { CLUSTER_SLUGS, type RadarPayload } from "@/lib/live-types";

function keyMatches(given: string | null, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const httpUrl = z
  .string()
  .max(2000)
  .refine((u) => {
    try {
      const p = new URL(u).protocol;
      return p === "http:" || p === "https:";
    } catch {
      return false;
    }
  }, "url harus http(s)");

const isoDate = z
  .string()
  .max(64)
  .refine((s) => !Number.isNaN(new Date(s).getTime()), "tanggal tidak valid");

const payloadSchema = z.object({
  run_id: z.string().min(1).max(128),
  trigger: z.enum(["schedule", "manual"]),
  started_at: isoDate,
  finished_at: isoDate.optional(),
  items: z
    .array(
      z.object({
        source: z.enum(["news", "yt"]),
        cluster: z.enum(CLUSTER_SLUGS as unknown as [string, ...string[]]),
        title: z
          .string()
          .trim()
          .min(1)
          .transform((t) => t.slice(0, 300)),
        url: httpUrl,
        publisher: z
          .string()
          .max(300)
          .nullish()
          .transform((v) => (v ? v.slice(0, 200) : null)),
        published_at: isoDate.nullish(),
      }),
    )
    .max(500),
  sources: z
    .array(
      z.object({
        key: z.enum(["gnews", "youtube"]),
        label: z.string().max(100),
        ok: z.boolean(),
        count: z.number().int().min(0),
        note: z.string().max(300).optional(),
      }),
    )
    .max(10),
});

export async function POST(request: Request) {
  const expected = process.env.POLIA_INTERNAL_KEY;
  if (!expected) {
    return Response.json({ ok: false, message: "POLIA_INTERNAL_KEY belum diisi di server" }, { status: 503 });
  }
  if (!keyMatches(request.headers.get("x-polia-key"), expected)) {
    return Response.json({ ok: false, message: "Kunci internal tidak valid" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: "Body bukan JSON" }, { status: 400 });
  }

  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, message: "Payload tidak valid", issues: parsed.error.issues.slice(0, 10) },
      { status: 400 },
    );
  }

  try {
    const result = await saveRadarRun(parsed.data as RadarPayload);
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error("[polia] gagal menyimpan hasil radar:", (err as Error).message);
    return Response.json({ ok: false, message: "Gagal menyimpan ke database" }, { status: 500 });
  }
}
