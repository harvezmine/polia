"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { CLUSTERS, LIME, PLAT, SENT_COLOR, SENT_NAME, type PlatKey } from "@/lib/mock/trends";
import { PRODUCTS, productById } from "@/lib/mock/brand";
import { rng, type GLink, type GNode, type Graph } from "@/lib/trends/graph";
import { Icon } from "../Icon";

export type Sel =
  | { t: "summary" }
  | { t: "cluster"; c: number }
  | { t: "kw"; id: string }
  | { t: "prod"; id: string }
  | { t: "pair"; c: number; p: string }
  | { t: "sig"; id: string };

type Mode = "cluster" | "sent" | "plat";

const rad = (d: GNode) => (d.type === "kw" ? 4.5 + (d.w ?? 1) * 1.25 : d.type === "prod" ? 12 : d.live ? 3.6 : 3);
const sid = (x: string | GNode) => (typeof x === "string" ? x : x.id);

export function TrendMap({ graph, sel, onSelect }: { graph: Graph; sel: Sel; onSelect: (s: Sel) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("cluster");
  const [platOn, setPlatOn] = useState<Set<PlatKey>>(new Set(Object.keys(PLAT) as PlatKey[]));
  const [showProd, setShowProd] = useState(true);
  const [minScore, setMinScore] = useState(50);
  const [panelOpen, setPanelOpen] = useState(true);
  const [counts, setCounts] = useState({ n: 0, e: 0 });

  const api = useRef<{
    paint: (m: Mode) => void; filter: (p: Set<PlatKey>, sp: boolean, ms: number) => void; focus: (ids: Set<string> | null) => void;
    fit: (dur?: number) => void; zoomBy: (k: number) => void; nb: Map<string, Set<string>>; nodes: GNode[]; links: GLink[];
  } | null>(null);
  const onSelectRef = useRef(onSelect);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  // layout (sekali per data)
  const laid = useMemo(() => {
    const R = rng(7);
    const nodes: GNode[] = graph.nodes.map((n) => ({ ...n }));
    const links: GLink[] = graph.links.map((l) => ({ ...l }));
    const centers = CLUSTERS.map((_, i) => { const a = -Math.PI / 2 + (i / CLUSTERS.length) * 2 * Math.PI; return { x: Math.cos(a) * 360, y: Math.sin(a) * 250 }; });
    const prodTarget: Record<string, { x: number; y: number }> = {};
    for (const p of PRODUCTS) {
      let sx = 0, sy = 0, sw = 0;
      for (const l of links) if (l.kind === "prod" && sid(l.source) === p.id) { const w = ((l.score ?? 50) - 40) ** 2; sx += centers[l.k!].x * w; sy += centers[l.k!].y * w; sw += w; }
      prodTarget[p.id] = sw ? { x: (sx / sw) * 0.72, y: (sy / sw) * 0.72 } : { x: 0, y: 0 };
    }
    const tx = (d: GNode) => (d.type === "prod" ? prodTarget[d.id].x : centers[d.k].x);
    const ty = (d: GNode) => (d.type === "prod" ? prodTarget[d.id].y : centers[d.k].y);
    nodes.forEach((d) => { d.x = tx(d) + (R() - 0.5) * 60; d.y = ty(d) + (R() - 0.5) * 60; });
    const sim = d3.forceSimulation(nodes as d3.SimulationNodeDatum[] as GNode[] & d3.SimulationNodeDatum[])
      .force("link", d3.forceLink<GNode & d3.SimulationNodeDatum, GLink & d3.SimulationLinkDatum<GNode & d3.SimulationNodeDatum>>(links as never).id((d) => d.id)
        .distance((l) => (l.kind === "sig" ? 20 : l.kind === "kw" ? 46 : l.kind === "bridge" ? 170 : 200))
        .strength((l) => (l.kind === "prod" ? 0.012 : l.kind === "bridge" ? 0.04 : l.cross ? 0.015 : 0.55)))
      .force("charge", d3.forceManyBody<GNode & d3.SimulationNodeDatum>().strength((d) => (d.type === "kw" ? -150 : d.type === "prod" ? -380 : -20)).distanceMax(380))
      .force("x", d3.forceX<GNode & d3.SimulationNodeDatum>(tx).strength((d) => (d.type === "prod" ? 0.3 : d.type === "sig" ? 0.15 : 0.13)))
      .force("y", d3.forceY<GNode & d3.SimulationNodeDatum>(ty).strength((d) => (d.type === "prod" ? 0.3 : d.type === "sig" ? 0.15 : 0.13)))
      .force("collide", d3.forceCollide<GNode & d3.SimulationNodeDatum>((d) => rad(d) + (d.type === "kw" ? 7 : d.type === "prod" ? 14 : 1.2)))
      .stop();
    for (let i = 0; i < 450; i++) sim.tick();
    return { nodes, links };
  }, [graph]);

  // render
  useEffect(() => {
    const svgEl = svgRef.current!;
    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();
    const root = svg.append("g");
    const gL = root.append("g"), gN = root.append("g"), gT = root.append("g");
    const { nodes, links } = laid;
    const S = (x: string | GNode) => x as GNode;

    const nb = new Map(nodes.map((n) => [n.id, new Set([n.id])]));
    links.forEach((l) => { nb.get(S(l.source).id)!.add(S(l.target).id); nb.get(S(l.target).id)!.add(S(l.source).id); });

    const linkSel = gL.selectAll<SVGLineElement, GLink>("line").data(links).join("line")
      .attr("class", (d) => `lk ${d.kind}`)
      .attr("x1", (d) => S(d.source).x!).attr("y1", (d) => S(d.source).y!).attr("x2", (d) => S(d.target).x!).attr("y2", (d) => S(d.target).y!)
      .attr("stroke-width", (d) => (d.kind === "prod" ? 1.4 : d.kind === "bridge" ? 1.2 : 0.8));
    const nodeSel = gN.selectAll<SVGGElement, GNode>("g").data(nodes).join("g")
      .attr("class", (d) => `n ${d.type}${d.live ? " live" : ""}`).attr("transform", (d) => `translate(${d.x},${d.y})`);
    nodeSel.filter((d) => d.type !== "prod").append("circle").attr("r", rad);
    nodeSel.filter((d) => d.type === "prod").append("path").attr("d", d3.symbol(d3.symbolDiamond, 420)()!);
    const labSel = gT.selectAll<SVGTextElement, GNode>("text").data(nodes.filter((d) => d.type !== "sig")).join("text")
      .attr("class", (d) => `lab ${d.type === "prod" ? "prod" : (d.w ?? 0) < 6 ? "minor" : ""}`)
      .attr("x", (d) => d.x!).attr("y", (d) => (d.type === "prod" ? d.y! + 28 : d.y! - rad(d) - 6))
      .text((d) => (d.type === "prod" ? `◆ ${d.label}` : d.label!));

    let mode: Mode = "cluster";
    let vis: (d: GNode) => boolean = () => true;
    let minS = 50;
    const col = (d: GNode) => (d.type === "prod" ? LIME : mode === "cluster" ? CLUSTERS[d.k].color : mode === "sent" ? SENT_COLOR[String(d.s ?? 0)] : PLAT[d.p ?? "news"].c);
    const paint = (m: Mode) => {
      mode = m;
      nodeSel.select("circle").attr("fill", col).attr("fill-opacity", (d) => (d.type === "sig" ? 0.82 : 1));
      linkSel.attr("stroke", (d) => (d.kind === "prod" ? LIME : mode === "cluster" ? CLUSTERS[S(d.source).k >= 0 ? S(d.source).k : S(d.target).k].color : "#7C89A8"));
    };
    const linkVis = (d: GLink) => vis(S(d.source)) && vis(S(d.target)) && (d.kind !== "prod" || (d.score ?? 0) >= minS);
    const filter = (p: Set<PlatKey>, sp: boolean, ms: number) => {
      minS = ms;
      vis = (d) => (d.type === "prod" ? sp : p.has(d.p ?? "news"));
      nodeSel.style("display", (d) => (vis(d) ? null : "none"));
      labSel.style("display", (d) => (vis(d) ? null : "none"));
      linkSel.style("display", (d) => (linkVis(d) ? null : "none"));
      setCounts({ n: nodes.filter(vis).length, e: links.filter(linkVis).length });
    };
    const focus = (ids: Set<string> | null) => {
      root.classed("focus", !!ids);
      nodeSel.classed("hl", (d) => !!ids && ids.has(d.id));
      labSel.classed("hl", (d) => !!ids && ids.has(d.id));
      linkSel.classed("hl", (d) => !!ids && ids.has(S(d.source).id) && ids.has(S(d.target).id));
    };

    const zoom = d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.3, 5]).on("zoom", (e) => root.attr("transform", e.transform.toString()));
    svg.call(zoom).on("dblclick.zoom", null);
    const fit = (dur = 600) => {
      const vs = nodes.filter(vis);
      if (!vs.length) return;
      const xs = vs.map((n) => n.x!), ys = vs.map((n) => n.y!);
      const x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30, y0 = Math.min(...ys) - 30, y1 = Math.max(...ys) + 30;
      const W = svgEl.clientWidth, H = svgEl.clientHeight;
      const pl = cardRef.current?.querySelector(".ov-title.collapsed") ? 30 : 270, pr = 30, pt = 60, pb = 80;
      const k = Math.min((W - pl - pr) / (x1 - x0), (H - pt - pb) / (y1 - y0));
      const t = d3.zoomIdentity.translate(pl + ((W - pl - pr) - (x1 - x0) * k) / 2 - x0 * k, pt + ((H - pt - pb) - (y1 - y0) * k) / 2 - y0 * k).scale(k);
      if (dur) svg.transition().duration(dur).call(zoom.transform, t); else svg.call(zoom.transform, t);
    };
    const zoomBy = (k: number) => svg.transition().call(zoom.scaleBy, k);

    const tip = tipRef.current!;
    let pinned = false;
    const showTip = (e: MouseEvent, d: GNode) => {
      const r = cardRef.current!.getBoundingClientRect();
      let h: string;
      const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
      if (d.type === "prod") h = `<b>◆ ${esc(productById(d.id)?.name ?? "")}</b><span>Produk klien · klik untuk lihat tren terkait</span>`;
      else if (d.type === "kw") h = `<b>${esc(d.label!)}</b><span>${esc(CLUSTERS[d.k].name)}</span><br>${PLAT[d.p!].n} · ${SENT_NAME[String(d.s)]} · <span style="color:#4ADE80">${d.g}</span>`;
      else h = `<b>${d.live ? '<span class="tag-live">LIVE</span> ' : ""}${esc(d.title ?? "Sinyal")}</b><span>${PLAT[d.p!].n}${d.publisher ? " · " + esc(d.publisher) : ""} · ${SENT_NAME[String(d.s)]}${d.live ? " (heuristik)" : " · contoh"}</span>`;
      tip.innerHTML = h;
      tip.style.opacity = "1";
      tip.style.left = `${Math.min(e.clientX - r.left + 14, r.width - 290)}px`;
      tip.style.top = `${e.clientY - r.top + 14}px`;
    };
    nodeSel
      .on("mouseenter", (e: MouseEvent, d) => { if (!pinned) focus(nb.get(d.id)!); showTip(e, d); })
      .on("mousemove", (e: MouseEvent, d) => showTip(e, d))
      .on("mouseleave", () => { if (!pinned) focus(null); tip.style.opacity = "0"; })
      .on("click", (e: MouseEvent, d) => {
        e.stopPropagation();
        pinned = true;
        onSelectRef.current(d.type === "prod" ? { t: "prod", id: d.id } : d.type === "kw" ? { t: "kw", id: d.id } : { t: "sig", id: d.id });
      });
    svg.on("click", () => { pinned = false; onSelectRef.current({ t: "summary" }); });

    api.current = { paint, filter, focus: (ids) => { pinned = !!ids; focus(ids); }, fit, zoomBy, nb, nodes, links };
    paint("cluster");
    filter(new Set(Object.keys(PLAT) as PlatKey[]), true, 50);
    requestAnimationFrame(() => fit(0));
    const ro = new ResizeObserver(() => fit(0));
    ro.observe(svgEl);
    return () => { ro.disconnect(); svg.on(".zoom", null); };
  }, [laid]);

  useEffect(() => { api.current?.paint(mode); }, [mode]);
  useEffect(() => { api.current?.filter(platOn, showProd, minScore); }, [platOn, showProd, minScore]);

  // sorot sesuai pilihan di panel
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const S = (x: string | GNode) => x as GNode;
    if (sel.t === "summary") return a.focus(null);
    if (sel.t === "cluster" || sel.t === "pair") {
      const ids = new Set(a.nodes.filter((n) => n.k === sel.c).map((n) => n.id));
      a.links.forEach((l) => { if (l.kind === "prod" && l.k === sel.c && (sel.t === "cluster" || S(l.source).id === sel.p)) ids.add(S(l.source).id); });
      return a.focus(ids);
    }
    if (sel.t === "kw" || sel.t === "prod" || sel.t === "sig") a.focus(a.nb.get(sel.id) ?? null);
  }, [sel, laid]);

  const legend = mode === "cluster"
    ? CLUSTERS.map((c) => (
      <button key={c.id} className="chip" onClick={(e) => { e.stopPropagation(); onSelect({ t: "cluster", c: c.id }); }}>
        <i style={{ background: c.color }} />{c.sensitive ? "⚠ " : ""}{c.name} <small>{c.growth}</small>
      </button>))
    : mode === "sent"
      ? [<span key="s1" className="chip"><i style={{ background: SENT_COLOR["1"] }} />Positif</span>, <span key="s0" className="chip"><i style={{ background: SENT_COLOR["0"] }} />Netral</span>, <span key="s-1" className="chip"><i style={{ background: SENT_COLOR["-1"] }} />Negatif</span>, <span key="sp" className="chip"><i style={{ background: LIME }} />Produk</span>]
      : (Object.values(PLAT)).map((p) => <span key={p.n} className="chip"><i style={{ background: p.c }} />{p.n}</span>);

  return (
    <div className="mapcard" ref={cardRef}>
      <svg ref={svgRef} className="graph" role="img" aria-label="Peta jaringan tren: klaster topik, sinyal, dan produk" />
      <div className={`ov ov-title ${panelOpen ? "" : "collapsed"}`}>
        <div className="row between">
          <h3><span className="livedot" />Peta jaringan tren</h3>
          <button className="linkbtn" style={{ color: "var(--map-ink2)" }} onClick={() => { setPanelOpen((o) => !o); setTimeout(() => api.current?.fit(), 50); }} aria-label={panelOpen ? "Ciutkan panel" : "Buka panel"}>
            <Icon name={panelOpen ? "left" : "filter"} size={15} />
          </button>
        </div>
        {panelOpen && <>
          <p>Simpul = topik, hashtag & sinyal. Kedekatan = sering muncul bersama. ◆ = produkmu. Sinyal bergaris hijau = live dari n8n.</p>
          <div className="ov-lbl">Warnai berdasarkan</div>
          <div className="seg">
            {(["cluster", "sent", "plat"] as Mode[]).map((m) => <button key={m} className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{m === "cluster" ? "Klaster" : m === "sent" ? "Sentimen" : "Platform"}</button>)}
          </div>
          <div className="ov-lbl">Sumber</div>
          <div className="chips">
            {(Object.entries(PLAT) as [PlatKey, (typeof PLAT)[PlatKey]][]).map(([k, p]) => (
              <button key={k} className={`chip ${platOn.has(k) ? "" : "off"}`} onClick={() => setPlatOn((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; })}>
                <i style={{ background: p.c }} />{p.n} {p.live ? <span className="tag-live">LIVE</span> : <span className="tag-mock">CONTOH</span>}
              </button>
            ))}
          </div>
          <div className="toggle">Tampilkan produk di peta <button className={`sw ${showProd ? "on" : ""}`} onClick={() => setShowProd((v) => !v)} aria-pressed={showProd} aria-label="Tampilkan produk" /></div>
          <div className="ov-lbl">Relevansi produk min. <b style={{ color: LIME }}>{minScore}</b></div>
          <input type="range" min={0} max={90} step={5} value={minScore} onChange={(e) => setMinScore(+e.target.value)} aria-label="Skor relevansi minimum" />
        </>}
      </div>
      <div className="ov ov-meta"><span><b>{counts.n}</b> simpul</span><span><b>{counts.e}</b> sisi</span><span><b>{graph.liveCount}</b> sinyal live</span></div>
      <div className="ov ov-zoom">
        <button onClick={() => api.current?.zoomBy(1.3)} aria-label="Perbesar">+</button>
        <button onClick={() => api.current?.zoomBy(1 / 1.3)} aria-label="Perkecil">−</button>
        <button onClick={() => api.current?.fit()} title="Pas layar" aria-label="Pas layar">⤢</button>
      </div>
      <div className="ov ov-legend"><span className="ttl">{mode === "cluster" ? "Klaster" : mode === "sent" ? "Sentimen" : "Platform"}</span>{legend}</div>
      <div className="tip" ref={tipRef} />
    </div>
  );
}
