"use client";

import { Icon, PlatformIcon } from "./Icon";
import { DraftText } from "./ui";
import type { Variant } from "@/lib/mock/content";
import type { SocialAccount } from "@/lib/mock/connectors";
import { PLATFORM_META } from "@/lib/mock/connectors";

function Media({ v }: { v: Variant }) {
  if (!v.media || v.media.kind === "none") return null;
  const tall = v.platform === "tiktok" || (v.platform === "youtube" && v.format.toLowerCase().includes("short")) || v.format.toLowerCase().includes("reels");
  const sq = v.platform === "instagram" && !tall;
  return (
    <div className={`pv-media ${tall ? "tall" : sq ? "sq" : ""}`} style={tall ? { maxWidth: 260, margin: "0 auto" } : undefined}>
      <div style={{ textAlign: "center", opacity: 0.9 }}>
        <Icon name={v.media.kind === "video" ? "play" : v.media.kind === "carousel" ? "layers" : "image"} size={30} />
        <div style={{ marginTop: 6 }}>{v.media.kind === "video" ? "Video" : v.media.kind === "carousel" ? "Carousel" : "Gambar"}</div>
      </div>
      <span className="ph-label">{v.media.label}</span>
    </div>
  );
}

/** Pratinjau posting per platform. Bentuk umum, bukan replika tampilan resmi platform. */
export function PostPreview({ v, account }: { v: Variant; account: SocialAccount }) {
  const meta = PLATFORM_META[v.platform];
  const over = v.body.length > meta.limit;
  const body = <DraftText text={v.body} />;
  const tags = v.hashtags.length > 0 && <div style={{ color: "var(--accent)", marginTop: 8 }}>{v.hashtags.join(" ")}</div>;

  return (
    <div className="pv">
      <div className="pv-h">
        <PlatformIcon platform={v.platform} size={30} />
        <div className="grow">
          <b>{account.name}</b>
          <span>{meta.name} · {account.handle} · {v.format}</span>
        </div>
        <span className={`badge ${over ? "red" : "gray"}`} title="Batas karakter platform">{v.body.length.toLocaleString("id-ID")}/{meta.limit.toLocaleString("id-ID")}</span>
      </div>
      {(v.platform === "linkedin" || v.platform === "facebook") ? (
        <>
          <div className="pv-body">{body}{tags}</div>
          <Media v={v} />
          <div className="pv-foot"><span>👍 Suka</span><span>💬 Komentar</span><span>↗ Bagikan</span></div>
        </>
      ) : (
        <>
          <Media v={v} />
          <div className="pv-body" style={{ paddingTop: 12 }}>{body}{tags}</div>
          <div className="pv-foot"><span>♡</span><span>💬</span><span>↗</span><span style={{ marginLeft: "auto" }}>🔖</span></div>
        </>
      )}
    </div>
  );
}
