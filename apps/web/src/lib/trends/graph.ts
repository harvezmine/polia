import type { LiveItem } from "../live-types";
import { CLUSTERS, KEYWORDS, BRIDGES, SCORE, SAMPLE_SIGNALS, type PlatKey, type Sent } from "../mock/trends";
import { PRODUCTS, type ProductId } from "../mock/brand";

/**
 * Graf Peta Tren gaya SNA: simpul topik (kw), sinyal (sig: artikel/video/unggahan), dan produk klien (prod).
 * Sinyal Berita & YouTube diambil dari radar n8n bila ada; platform lain (dan fallback) memakai data contoh.
 */

export interface GNode {
  id: string;
  type: "kw" | "sig" | "prod";
  k: number; // klaster; produk = -1
  p?: PlatKey;
  s?: Sent;
  w?: number;
  label?: string;
  g?: string;
  live?: boolean;
  title?: string;
  url?: string;
  publisher?: string | null;
  at?: string | null;
  x?: number;
  y?: number;
}

export interface GLink {
  source: string | GNode;
  target: string | GNode;
  kind: "sig" | "kw" | "bridge" | "prod";
  score?: number;
  k?: number;
  cross?: boolean;
}

export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NEG = ["phk", "kecelakaan", "tewas", "korban", "demo", "mogok", "turun", "rugi", "anjlok", "krisis", "gagal", "naik tarif", "kenaikan tarif", "mahal", "protes", "tolak", "sengketa", "banjir", "kebakaran", "ledakan", "pemutusan", "tutup", "bangkrut", "lesu", "melemah", "defisit", "pungli", "tersangka"];
const POS = ["tumbuh", "investasi", "ekspansi", "efisien", "hemat", "resmi", "peluncuran", "meluncurkan", "groundbreaking", "naik kelas", "inovasi", "sukses", "rekor", "meningkat", "peluang", "kerja sama", "kolaborasi", "penghargaan", "zero accident", "berhasil", "baru", "modern", "digitalisasi", "pelatihan", "sertifikasi"];

/** Heuristik sederhana berbasis kata kunci (bukan model). Dipakai hanya untuk mewarnai sinyal live. */
export function heuristicSentiment(title: string): Sent {
  const t = title.toLowerCase();
  const n = NEG.filter((w) => t.includes(w)).length;
  const p = POS.filter((w) => t.includes(w)).length;
  return n > p ? -1 : p > n ? 1 : 0;
}

function tokens(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9#\s.]/g, " ").split(/\s+/).filter((w) => w.length > 2);
}

/** Topik klaster yang paling cocok dengan judul sinyal. */
function bestKeyword(title: string, cluster: number, platform: PlatKey) {
  const kws = KEYWORDS.filter((k) => k.k === cluster);
  const tt = new Set(tokens(title));
  let best = kws[0], bestScore = -1;
  for (const k of kws) {
    const kt = tokens(k.label.replace("#", ""));
    let sc = kt.filter((w) => tt.has(w)).length * 3 + (k.p === platform ? 1 : 0) + k.w / 20;
    if (title.toLowerCase().includes(k.label.toLowerCase().replace("#", ""))) sc += 5;
    if (sc > bestScore) { bestScore = sc; best = k; }
  }
  return best;
}

export interface Graph {
  nodes: GNode[];
  links: GLink[];
  liveCount: number;
  liveByCluster: Record<number, LiveItem[]>;
}

export const MAX_LIVE_PER_CLUSTER = 24;

export function buildGraph(live: LiveItem[]): Graph {
  const R = rng(11);
  const pickW = (o: Partial<Record<PlatKey, number>>) => { const r = R(); let a = 0; for (const [k, v] of Object.entries(o)) { a += v!; if (r <= a) return k as PlatKey; } return Object.keys(o)[0] as PlatKey; };

  const nodes: GNode[] = KEYWORDS.map((k) => ({ id: k.id, type: "kw", k: k.k, p: k.p, s: k.s, w: k.w, label: k.label, g: k.g }));
  const links: GLink[] = [];
  const liveByCluster: Record<number, LiveItem[]> = {};
  const hasLive = { news: live.some((i) => i.source === "news"), yt: live.some((i) => i.source === "yt") };

  for (const c of CLUSTERS) {
    const kws = KEYWORDS.filter((k) => k.k === c.id);
    const items = live.filter((i) => i.cluster === c.slug).slice(0, MAX_LIVE_PER_CLUSTER);
    liveByCluster[c.id] = items;

    // sinyal live
    items.forEach((it, i) => {
      const p: PlatKey = it.source === "yt" ? "yt" : "news";
      const id = `L${c.id}_${i}`;
      nodes.push({ id, type: "sig", k: c.id, p, s: heuristicSentiment(it.title), w: 1, live: true, title: it.title, url: it.url, publisher: it.publisher, at: it.publishedAt ?? it.fetchedAt });
      const kw = bestKeyword(it.title, c.id, p);
      links.push({ source: id, target: kw.id, kind: "sig" });
      if (R() < 0.35) { const k2 = kws[Math.floor(R() * kws.length)]; if (k2.id !== kw.id) links.push({ source: id, target: k2.id, kind: "sig" }); }
    });

    // sinyal contoh: platform non-live, ditambah berita/YouTube bila radar belum punya data
    const n = 16 + Math.floor(R() * 8);
    const mix = Object.fromEntries(Object.entries(c.mix).filter(([k]) => !(k === "news" && hasLive.news) && !(k === "yt" && hasLive.yt))) as Partial<Record<PlatKey, number>>;
    const total = Object.values(mix).reduce((a, b) => a + (b ?? 0), 0);
    if (total > 0) {
      const norm = Object.fromEntries(Object.entries(mix).map(([k, v]) => [k, (v ?? 0) / total])) as Partial<Record<PlatKey, number>>;
      const count = Math.max(6, Math.round(n * (items.length ? total : 1)));
      for (let i = 0; i < count; i++) {
        const p = pickW(norm);
        const sr = R() * 100;
        const s: Sent = sr < c.sent[0] ? 1 : sr < c.sent[0] + c.sent[1] ? 0 : -1;
        const id = `s${c.id}_${i}`;
        const samples = SAMPLE_SIGNALS[c.id];
        nodes.push({ id, type: "sig", k: c.id, p, s, w: 1, title: samples[i % samples.length] });
        const same = kws.filter((k) => k.p === p); const pool = same.length ? same : kws;
        const first = pool[Math.floor(R() * pool.length)];
        links.push({ source: id, target: first.id, kind: "sig" });
        if (R() < 0.55) { const k2 = kws[Math.floor(R() * kws.length)]; if (k2 !== first) links.push({ source: id, target: k2.id, kind: "sig" }); }
        if (R() < 0.12) { const oc = CLUSTERS[(c.id + 1 + Math.floor(R() * 5)) % CLUSTERS.length]; const ok = KEYWORDS.filter((k) => k.k === oc.id); links.push({ source: id, target: ok[Math.floor(R() * ok.length)].id, kind: "sig", cross: true }); }
      }
    }

    kws.forEach((k, i) => {
      if (i > 0) links.push({ source: kws[0].id, target: k.id, kind: "kw" });
      if (i > 1 && R() < 0.55) links.push({ source: kws[i - 1].id, target: k.id, kind: "kw" });
    });
  }

  BRIDGES.forEach(([a, b]) => links.push({ source: a, target: b, kind: "bridge" }));

  for (const p of PRODUCTS) nodes.push({ id: p.id, type: "prod", k: -1, label: p.short });
  for (const c of CLUSTERS) {
    const top = KEYWORDS.filter((k) => k.k === c.id).sort((a, b) => b.w - a.w)[0];
    for (const p of PRODUCTS) {
      const sc = SCORE[c.id][p.id as ProductId];
      if (sc >= 45) links.push({ source: p.id, target: top.id, kind: "prod", score: sc, k: c.id });
    }
  }

  return { nodes, links, liveCount: live.length, liveByCluster };
}
