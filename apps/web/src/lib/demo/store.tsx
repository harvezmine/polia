"use client";

/**
 * State demo di browser (localStorage). Meniru aturan produk: approval wajib, profil pribadi hanya bisa di-approve
 * pemiliknya, edit setelah approve memicu approval ulang, dan publish gagal bila akun tujuan bermasalah.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ACCOUNTS, accountById, type SocialAccount } from "../mock/connectors";
import { seedDrafts, seedIdeas, type Draft, type Idea, type Variant } from "../mock/content";
import { seedAudit, seedNotifPrefs, type AuditEntry, type NotifMode } from "../mock/ops";
import { BRAND, productById } from "../mock/brand";
import { CLUSTERS, OPP, SCORE } from "../mock/trends";
import { can, type DemoUser } from "../session";
import { at } from "../time";

const KEY = "polia-demo-v1";

interface State {
  drafts: Draft[];
  ideas: Idea[];
  audit: AuditEntry[];
  accounts: Record<string, Partial<SocialAccount>>;
  notif: Record<string, { mode: NotifMode; channel: "whatsapp" | "telegram" | "email" }>;
  trendFeedback: Record<string, "saved" | "dismissed">;
  brief: string;
  seq: number;
}

const seed = (): State => ({
  drafts: seedDrafts(),
  ideas: seedIdeas(),
  audit: seedAudit(),
  accounts: {},
  notif: seedNotifPrefs(),
  trendFeedback: {},
  brief: BRAND.brief,
  seq: 100,
});

export interface Toast { id: number; kind: "ok" | "err" | "info"; text: string }

type Result = { ok: true } | { ok: false; reason: string };

interface Store extends State {
  user: DemoUser;
  ready: boolean;
  toasts: Toast[];
  toast: (text: string, kind?: Toast["kind"]) => void;
  account: (id: string) => SocialAccount;
  accountsAll: SocialAccount[];
  canApprove: (d: Draft) => Result;
  approve: (id: string) => Result;
  reject: (id: string, note: string) => Result;
  requestChanges: (id: string, note: string) => Result;
  submit: (id: string) => Result;
  editVariant: (id: string, idx: number, body: string) => Result;
  answerClarifications: (id: string, answers: string[]) => Result;
  retry: (id: string) => Result;
  reschedule: (id: string, iso: string) => Result;
  reconnect: (accountId: string) => void;
  saveTrend: (clusterId: number, productId: string) => Result;
  dismissTrend: (clusterId: number, productId: string, reason: string) => Result;
  draftFromTrend: (clusterId: number, productId: string) => Draft | null;
  draftFromIdea: (ideaId: string) => Draft | null;
  planIdea: (ideaId: string, iso: string | null) => Result;
  addIdea: (idea: Omit<Idea, "id" | "status" | "createdBy">) => Result;
  setNotif: (type: string, patch: Partial<{ mode: NotifMode; channel: "whatsapp" | "telegram" | "email" }>) => void;
  setBrief: (text: string) => void;
  log: (action: string, entity: string, detail: string) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function useDemo(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useDemo di luar DemoProvider");
  return s;
}

const PLAT_TO_KEY: Record<string, Variant["platform"]> = { LinkedIn: "linkedin", Instagram: "instagram", TikTok: "tiktok", YouTube: "youtube", Facebook: "facebook" };
const DEFAULT_ACCOUNT: Record<Variant["platform"], string> = { linkedin: "li-co", instagram: "ig", tiktok: "tt", youtube: "yt", facebook: "fb", x: "x" };

/** "AI" demo: menyusun varian dari angle + data produk, tanpa angka atau nama yang tidak ada di input. */
function generateVariants(title: string, angle: string, productId: string | undefined, platforms: string[]): Variant[] {
  const p = productById(productId);
  const usp = p ? p.usp[0] : "";
  return platforms.slice(0, 3).map((pl) => {
    const platform = PLAT_TO_KEY[pl] ?? "linkedin";
    const accountId = DEFAULT_ACCOUNT[platform];
    if (platform === "tiktok" || platform === "youtube") {
      return {
        platform, accountId, format: platform === "youtube" ? "Shorts 30–45 detik" : "Video 30 detik · script",
        body: `HOOK (0–3 dtk): "${title}"\nSCENE 1: Teknisi memperlihatkan masalahnya langsung di lapangan.\nVO: "${angle}"\nSCENE 2: Close-up solusi${usp ? ` (${usp.toLowerCase()})` : ""}.\nCTA: "Simpan dan kirim ke tim kamu."`,
        hashtags: ["#anakteknik", "#pabrik", "#maintenance"], media: { kind: "video", label: "Video 9:16 · perlu direkam tim" },
      };
    }
    if (platform === "instagram" || platform === "facebook") {
      return {
        platform, accountId, format: "Carousel 5 slide",
        body: `${title} 👇\n\n${angle}\n\n${usp ? `Kami bantu lewat: ${usp.toLowerCase()}.\n\n` : ""}Simpan postingan ini untuk dicek bareng tim.`,
        hashtags: ["#manufaktur", "#industri", "#tipsteknis"], media: { kind: "carousel", label: "Carousel 5 slide · desain menyusul" },
      };
    }
    return {
      platform, accountId, format: "Teks + gambar",
      body: `${title}\n\n${angle}\n\n${usp ? `Di Sentra Presisi, kami membantu lewat ${usp.toLowerCase()}. ` : ""}Kalau tim kamu sedang menghadapi hal yang sama, mari diskusi.`,
      hashtags: ["#manufaktur", "#kawasanindustri"], media: { kind: "image", label: "Gambar pendukung · pilih dari galeri" },
    };
  });
}

export function DemoProvider({ user, children }: { user: DemoUser; children: ReactNode }) {
  const [state, setState] = useState<State>(seed);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const tid = useRef(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as State;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (saved && Array.isArray(saved.drafts)) setState({ ...seed(), ...saved });
      }
    } catch { /* state rusak: pakai seed */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const toast = useCallback((text: string, kind: Toast["kind"] = "ok") => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const account = useCallback((id: string): SocialAccount => {
    const base = accountById(id) ?? ACCOUNTS[0];
    return { ...base, ...(state.accounts[id] ?? {}) } as SocialAccount;
  }, [state.accounts]);

  const accountsAll = useMemo(() => ACCOUNTS.map((a) => ({ ...a, ...(state.accounts[a.id] ?? {}) }) as SocialAccount), [state.accounts]);

  const nowIso = () => new Date().toISOString();

  const mutate = useCallback((fn: (s: State) => State) => setState((s) => fn(s)), []);

  const pushAudit = (s: State, action: string, entity: string, detail: string, actor: string = user.id): State => ({
    ...s, seq: s.seq + 1, audit: [{ id: `a${s.seq + 1}`, at: nowIso(), actor, action, entity, detail, channel: "web" }, ...s.audit],
  });

  const updDraft = (s: State, id: string, fn: (d: Draft) => Draft): State => ({ ...s, drafts: s.drafts.map((d) => (d.id === id ? fn(d) : d)) });

  const canApprove = useCallback((d: Draft): Result => {
    const personal = d.variants.map((v) => accountById(v.accountId)).find((a) => a?.ownerType === "person");
    if (personal) {
      if (personal.ownerUserId !== user.id) return { ok: false, reason: `Posting ke profil pribadi hanya bisa di-approve pemiliknya (${personal.name}).` };
      return { ok: true };
    }
    if (!can.approveCompany(user.role)) return { ok: false, reason: "Role kamu tidak bisa approve posting akun perusahaan." };
    return { ok: true };
  }, [user]);

  const find = (id: string) => state.drafts.find((d) => d.id === id);

  const approve = useCallback((id: string): Result => {
    const d = state.drafts.find((x) => x.id === id);
    if (!d) return { ok: false, reason: "Draf tidak ditemukan" };
    if (d.status !== "pending_approval") return { ok: false, reason: "Draf tidak sedang menunggu approval" };
    const chk = canApprove(d);
    if (!chk.ok) { toast(chk.reason, "err"); return chk; }
    const future = d.scheduledAt && Date.parse(d.scheduledAt) > Date.now();
    const broken = d.variants.map((v) => account(v.accountId)).find((a) => a.status === "error" || a.status === "disconnected");
    mutate((s) => {
      let n = updDraft(s, id, (x) => ({
        ...x,
        approvals: [...x.approvals, { userId: user.id, decision: "approve", channel: "web", at: nowIso() }],
        status: future ? "scheduled" : broken ? "failed" : "published",
        publishedAt: future || broken ? x.publishedAt : nowIso(),
        error: !future && broken ? `${broken.name}: ${broken.statusNote ?? "akun bermasalah"}` : x.error,
        attempts: !future && broken ? 3 : x.attempts,
        metrics: !future && !broken ? { impressions: 0, reach: 0, reactions: 0, comments: 0, shares: 0, saves: 0, clicks: 0 } : x.metrics,
      }));
      n = pushAudit(n, "draft.approve", id, `Approve “${d.title}”`);
      if (!future) n = pushAudit(n, broken ? "publish.failed" : "publish.ok", id, broken ? `Gagal terbit: ${broken.name}` : "Tayang (demo: tidak benar-benar diposting)", "system");
      return n;
    });
    toast(future ? "Disetujui dan masuk antrian terbit" : broken ? "Disetujui, tapi terbit gagal: akun tujuan bermasalah" : "Disetujui dan langsung tayang (simulasi)", broken && !future ? "err" : "ok");
    return { ok: true };
  }, [state.drafts, canApprove, account, mutate, toast, user.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const reject = useCallback((id: string, note: string): Result => {
    const d = find(id);
    if (!d) return { ok: false, reason: "Draf tidak ditemukan" };
    const chk = canApprove(d);
    if (!chk.ok) { toast(chk.reason, "err"); return chk; }
    mutate((s) => pushAudit(updDraft(s, id, (x) => ({ ...x, status: "cancelled", approvals: [...x.approvals, { userId: user.id, decision: "reject", note, channel: "web", at: nowIso() }] })), "draft.reject", id, `Menolak: “${note || "tanpa catatan"}”`));
    toast("Draf ditolak. Tidak ada yang terbit.", "info");
    return { ok: true };
  }, [state.drafts, canApprove, mutate, toast, user.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const requestChanges = useCallback((id: string, note: string): Result => {
    const d = find(id);
    if (!d) return { ok: false, reason: "Draf tidak ditemukan" };
    const chk = canApprove(d);
    if (!chk.ok) { toast(chk.reason, "err"); return chk; }
    mutate((s) => pushAudit(updDraft(s, id, (x) => ({
      ...x, status: "drafting", version: x.version + 1,
      approvals: [...x.approvals, { userId: user.id, decision: "edit", note, channel: "web", at: nowIso() }],
      history: [...x.history, { version: x.version + 1, at: nowIso(), by: user.id, note: `Minta revisi: ${note}` }],
    })), "draft.edit", id, `Minta revisi: ${note}`));
    toast("Revisi diminta. Draf kembali ke pembuat.", "info");
    return { ok: true };
  }, [state.drafts, canApprove, mutate, toast, user.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = useCallback((id: string): Result => {
    if (!can.createDraft(user.role)) return { ok: false, reason: "Viewer tidak bisa mengirim draf" };
    mutate((s) => pushAudit(updDraft(s, id, (x) => ({ ...x, status: "pending_approval", scheduledAt: x.scheduledAt ?? at(2, 9, 0) })), "draft.schedule", id, "Dikirim untuk approval"));
    toast("Dikirim ke approver lewat WhatsApp & web");
    return { ok: true };
  }, [mutate, toast, user.role]); // eslint-disable-line react-hooks/exhaustive-deps

  const editVariant = useCallback((id: string, idx: number, body: string): Result => {
    if (!can.createDraft(user.role)) return { ok: false, reason: "Viewer tidak bisa mengedit" };
    const d = find(id);
    if (!d) return { ok: false, reason: "Draf tidak ditemukan" };
    const reapprove = d.status === "approved" || d.status === "scheduled";
    mutate((s) => pushAudit(updDraft(s, id, (x) => ({
      ...x, version: x.version + 1, status: reapprove ? "pending_approval" : x.status,
      variants: x.variants.map((v, i) => (i === idx ? { ...v, body } : v)),
      history: [...x.history, { version: x.version + 1, at: nowIso(), by: user.id, note: reapprove ? "Diedit setelah approve → perlu approval ulang" : "Teks varian diedit" }],
    })), "draft.edit", id, reapprove ? "Diedit setelah approve; approval ulang diminta" : "Teks diedit"));
    toast(reapprove ? "Tersimpan. Karena sudah di-approve, draf perlu approval ulang." : "Perubahan tersimpan", reapprove ? "info" : "ok");
    return { ok: true };
  }, [state.drafts, mutate, toast, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const answerClarifications = useCallback((id: string, answers: string[]): Result => {
    const d = find(id);
    if (!d) return { ok: false, reason: "Draf tidak ditemukan" };
    mutate((s) => pushAudit(updDraft(s, id, (x) => {
      let k = 0;
      const fill = (t: string) => t.replace(/\[[^\]]+\?\]/g, (m) => answers[k++]?.trim() || m);
      return {
        ...x, status: "pending_approval", version: x.version + 1, clarifications: [], scheduledAt: x.scheduledAt ?? at(3, 9, 0),
        variants: x.variants.map((v) => ({ ...v, body: fill(v.body) })),
        history: [...x.history, { version: x.version + 1, at: nowIso(), by: "ai", note: "Draf dilengkapi dari jawaban user (bukan tebakan AI)" }],
      };
    }), "draft.edit", id, "AI melengkapi draf dari jawaban klarifikasi"));
    toast("Draf dilengkapi dan dikirim untuk approval");
    return { ok: true };
  }, [state.drafts, mutate, toast]); // eslint-disable-line react-hooks/exhaustive-deps

  const retry = useCallback((id: string): Result => {
    const d = find(id);
    if (!d) return { ok: false, reason: "Draf tidak ditemukan" };
    if (!can.approveCompany(user.role)) { const r = { ok: false as const, reason: "Coba ulang butuh hak approve" }; toast(r.reason, "err"); return r; }
    const broken = d.variants.map((v) => account(v.accountId)).find((a) => a.status === "error" || a.status === "disconnected");
    mutate((s) => pushAudit(updDraft(s, id, (x) => (broken
      ? { ...x, attempts: (x.attempts ?? 0) + 1, error: `${broken.name}: ${broken.statusNote ?? "akun bermasalah"}` }
      : { ...x, status: "published", publishedAt: nowIso(), error: undefined, metrics: { impressions: 0, reach: 0, reactions: 0, comments: 0, shares: 0, saves: 0, clicks: 0 } })),
    broken ? "publish.failed" : "publish.retry", id, broken ? "Coba ulang gagal: akun masih bermasalah" : "Coba ulang berhasil, posting tayang"));
    toast(broken ? "Masih gagal. Hubungkan ulang akun di halaman Konektor." : "Berhasil tayang", broken ? "err" : "ok");
    return { ok: true };
  }, [state.drafts, account, mutate, toast, user.role]); // eslint-disable-line react-hooks/exhaustive-deps

  const reschedule = useCallback((id: string, iso: string): Result => {
    if (!can.createDraft(user.role)) { const r = { ok: false as const, reason: "Viewer tidak bisa mengubah jadwal" }; toast(r.reason, "err"); return r; }
    mutate((s) => pushAudit(updDraft(s, id, (x) => ({ ...x, scheduledAt: iso })), "calendar.move", id, "Jadwal digeser"));
    return { ok: true };
  }, [mutate, toast, user.role]); // eslint-disable-line react-hooks/exhaustive-deps

  const reconnect = useCallback((accountId: string) => {
    mutate((s) => pushAudit({ ...s, accounts: { ...s.accounts, [accountId]: { status: "active", expiresInDays: 60, statusNote: undefined } } }, "account.reconnect", accountId, `Menghubungkan ulang ${accountById(accountId)?.name ?? accountId}`));
    toast("Akun terhubung kembali (simulasi OAuth)");
  }, [mutate, toast]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveTrend = useCallback((cid: number, pid: string): Result => {
    if (!can.curateTrends(user.role)) { const r = { ok: false as const, reason: "Viewer hanya bisa melihat" }; toast(r.reason, "err"); return r; }
    const o = OPP[`${cid}-${pid}`];
    const c = CLUSTERS[cid];
    mutate((s) => {
      const idea: Idea = { id: `i${s.seq + 1}`, title: o?.angle.split(":")[1]?.replace(/[“”"]/g, "").trim().slice(0, 80) || c.name, angle: o?.angle ?? c.name, productId: pid as Idea["productId"], clusterSlug: c.slug, pillar: o?.pillar ?? "edu", platforms: o?.plat ?? ["LinkedIn"], origin: "trend", score: SCORE[cid][pid as "pA"], status: "backlog", createdBy: user.id };
      return pushAudit({ ...s, seq: s.seq + 1, ideas: [idea, ...s.ideas], trendFeedback: { ...s.trendFeedback, [`${cid}-${pid}`]: "saved" } }, "idea.save", idea.id, `Simpan jadi ide: ${c.name} → ${productById(pid)?.short}`);
    });
    toast("Tersimpan di backlog ide (Content Planning)");
    return { ok: true };
  }, [mutate, toast, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const dismissTrend = useCallback((cid: number, pid: string, reason: string): Result => {
    if (!can.curateTrends(user.role)) { const r = { ok: false as const, reason: "Viewer hanya bisa melihat" }; toast(r.reason, "err"); return r; }
    mutate((s) => pushAudit({ ...s, trendFeedback: { ...s.trendFeedback, [`${cid}-${pid}`]: "dismissed" } }, "idea.dismiss", `${cid}-${pid}`, `Tren ditolak: ${reason || "tanpa alasan"} (dipakai sebagai feedback skor)`));
    toast("Ditolak. Alasanmu dipakai untuk menyetel skor berikutnya.", "info");
    return { ok: true };
  }, [mutate, toast, user.role]); // eslint-disable-line react-hooks/exhaustive-deps

  const makeDraft = (s: State, base: { title: string; angle: string; productId?: string; clusterSlug?: string; pillar: string; platforms: string[]; origin: Draft["origin"]; flags?: string[] }): [State, Draft] => {
    const id = `d${s.seq + 1}`;
    const d: Draft = {
      id, title: base.title, productId: base.productId as Draft["productId"], clusterSlug: base.clusterSlug, pillar: base.pillar, authorId: user.id,
      status: "pending_approval", version: 1, createdAt: nowIso(), scheduledAt: at(2, 9, 0), origin: base.origin, channel: "web",
      variants: generateVariants(base.title, base.angle, base.productId, base.platforms), approvals: [],
      history: [{ version: 1, at: nowIso(), by: "ai", note: base.origin === "trend" ? "Draf dibuat AI dari kecocokan tren ↔ produk" : "Draf dibuat AI dari ide" }],
      flags: base.flags,
    };
    return [pushAudit({ ...s, seq: s.seq + 1, drafts: [d, ...s.drafts] }, "draft.create", id, `AI membuat draf “${d.title}”`), d];
  };

  const draftFromTrend = useCallback((cid: number, pid: string): Draft | null => {
    if (!can.createDraft(user.role)) { toast("Viewer tidak bisa membuat draf", "err"); return null; }
    const o = OPP[`${cid}-${pid}`];
    const c = CLUSTERS[cid];
    if (!o) { toast("Relevansi terlalu rendah untuk dibuatkan draf", "err"); return null; }
    const [n, d] = makeDraft(state, { title: o.angle.split(":")[1]?.replace(/[“”"]/g, "").split("+")[0].trim() || c.name, angle: o.angle, productId: pid, clusterSlug: c.slug, pillar: o.pillar, platforms: o.plat, origin: "trend", flags: o.risk.length ? o.risk : undefined });
    setState({ ...n, trendFeedback: { ...n.trendFeedback, [`${cid}-${pid}`]: "saved" } });
    toast("Draf dibuat dan menunggu approval");
    return d;
  }, [state, toast, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const draftFromIdea = useCallback((ideaId: string): Draft | null => {
    if (!can.createDraft(user.role)) { toast("Viewer tidak bisa membuat draf", "err"); return null; }
    const i = state.ideas.find((x) => x.id === ideaId);
    if (!i) return null;
    const [n, d] = makeDraft(state, { title: i.title, angle: i.angle, productId: i.productId, clusterSlug: i.clusterSlug, pillar: i.pillar, platforms: i.platforms, origin: i.origin === "trend" ? "trend" : "manual" });
    setState({ ...n, ideas: n.ideas.map((x) => (x.id === ideaId ? { ...x, status: "drafted" as const } : x)) });
    toast("Draf dibuat dari ide dan menunggu approval");
    return d;
  }, [state, toast, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const planIdea = useCallback((ideaId: string, iso: string | null): Result => {
    if (!can.curateTrends(user.role)) { const r = { ok: false as const, reason: "Viewer hanya bisa melihat" }; toast(r.reason, "err"); return r; }
    mutate((s) => pushAudit({ ...s, ideas: s.ideas.map((i) => (i.id === ideaId ? { ...i, status: iso ? "planned" : "backlog", plannedAt: iso ?? undefined } : i)) }, "calendar.move", ideaId, iso ? "Ide dijadwalkan di kalender" : "Ide dikembalikan ke backlog"));
    return { ok: true };
  }, [mutate, toast, user.role]); // eslint-disable-line react-hooks/exhaustive-deps

  const addIdea = useCallback((idea: Omit<Idea, "id" | "status" | "createdBy">): Result => {
    if (!can.curateTrends(user.role)) return { ok: false, reason: "Viewer hanya bisa melihat" };
    mutate((s) => pushAudit({ ...s, seq: s.seq + 1, ideas: [{ ...idea, id: `i${s.seq + 1}`, status: "backlog", createdBy: user.id }, ...s.ideas] }, "idea.save", `i${s.seq + 1}`, `Ide manual: ${idea.title}`));
    toast("Ide ditambahkan ke backlog");
    return { ok: true };
  }, [mutate, toast, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const setNotif = useCallback((type: string, patch: Partial<{ mode: NotifMode; channel: "whatsapp" | "telegram" | "email" }>) => {
    mutate((s) => ({ ...s, notif: { ...s.notif, [type]: { ...s.notif[type], ...patch } } }));
  }, [mutate]);

  const setBrief = useCallback((text: string) => {
    mutate((s) => pushAudit({ ...s, brief: text }, "product.update", "brand", "Brand Brief diedit manusia"));
    toast("Brand Brief tersimpan");
  }, [mutate, toast]); // eslint-disable-line react-hooks/exhaustive-deps

  const log = useCallback((action: string, entity: string, detail: string) => mutate((s) => pushAudit(s, action, entity, detail)), [mutate]); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = useCallback(() => {
    localStorage.removeItem(KEY);
    setState(seed());
    toast("Demo dikembalikan ke kondisi awal", "info");
  }, [toast]);

  const value: Store = {
    ...state, user, ready, toasts, toast, account, accountsAll, canApprove, approve, reject, requestChanges, submit, editVariant,
    answerClarifications, retry, reschedule, reconnect, saveTrend, dismissTrend, draftFromTrend, draftFromIdea, planIdea, addIdea,
    setNotif, setBrief, log, reset,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
