import type { CSSProperties } from "react";

const P: Record<string, React.ReactNode> = {
  home: <><path d="M3 10.5 12 3l9 7.5V21H3z" /><path d="M9 21v-6h6v6" /></>,
  radar: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><path d="M12 12 19 5" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  send: <path d="M4 12 20 4l-6 16-3-7z" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></>,
  plug: <path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0zM12 16v5" />,
  flow: <><circle cx="5" cy="6" r="2" /><circle cx="19" cy="6" r="2" /><circle cx="12" cy="18" r="2" /><path d="M7 6h10M6 8l5 8M18 8l-5 8" /></>,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  bell: <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12 5 5 9-10" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13 7 4 4" /></>,
  refresh: <path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" />,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
  sparkles: <><path d="M10 3 11.8 8.2 17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z" /><path d="M18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z" /></>,
  down: <path d="m6 9 6 6 6-6" />,
  right: <path d="m9 6 6 6-6 6" />,
  left: <path d="M15 6 9 12l6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  ext: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  warn: <><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 13.5A6 6 0 0 1 22 20" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />,
  play: <path d="M7 4v16l13-8z" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>,
  layers: <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" />,
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8z" />,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  drag: <path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  doc: <><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l4 2" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
};

export function Icon({ name, size, style, className }: { name: keyof typeof P | string; size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      width={size} height={size} style={style} className={className} aria-hidden>
      {P[name] ?? P.info}
    </svg>
  );
}

/** Logo platform sederhana (bentuk generik, bukan aset resmi). */
export function PlatformIcon({ platform, size = 16 }: { platform: string; size?: number }) {
  const s = { width: size, height: size, flex: "none" as const };
  switch (platform) {
    case "linkedin":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="5" fill="#0A66C2" /><path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 10v7" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>;
    case "instagram":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#F58529" /><stop offset=".5" stopColor="#DD2A7B" /><stop offset="1" stopColor="#8134AF" /></linearGradient></defs><rect width="24" height="24" rx="6" fill="url(#igg)" /><rect x="6" y="6" width="12" height="12" rx="4" stroke="#fff" strokeWidth="1.8" fill="none" /><circle cx="12" cy="12" r="2.8" stroke="#fff" strokeWidth="1.8" fill="none" /><circle cx="16" cy="8" r="1" fill="#fff" /></svg>;
    case "facebook":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="12" fill="#1877F2" /><path d="M13.5 19v-6h2l.4-2.4h-2.4V9.2c0-.7.3-1.2 1.3-1.2H16V5.9c-.4-.1-1.1-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.6H9V13h2v6z" fill="#fff" /></svg>;
    case "tiktok":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="6" fill="#111" /><path d="M13.5 5v9.2a2.6 2.6 0 1 1-2.2-2.6" stroke="#25F4EE" strokeWidth="2" fill="none" strokeLinecap="round" transform="translate(-.6 .4)" /><path d="M13.5 5v9.2a2.6 2.6 0 1 1-2.2-2.6M13.5 5c.3 1.9 1.6 3 3.5 3.2" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>;
    case "youtube":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect y="4" width="24" height="16" rx="5" fill="#FF0000" /><path d="M10 9v6l5-3z" fill="#fff" /></svg>;
    case "x":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="6" fill="#111" /><path d="m7 6 10 12M17 6 7 18" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg>;
    case "whatsapp":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="12" fill="#25D366" /><path d="M17.5 12a5.5 5.5 0 0 1-8 4.9L6.5 17.5l.7-2.8A5.5 5.5 0 1 1 17.5 12z" stroke="#fff" strokeWidth="1.6" fill="none" /></svg>;
    case "telegram":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="12" fill="#2AABEE" /><path d="m6 11.6 11-4.3-1.9 9.6-3.6-2.6-1.8 1.7.2-2.8 5-4.5-6.2 3.8z" fill="#fff" /></svg>;
    case "email":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="6" fill="#5B4CF5" /><rect x="5.5" y="7.5" width="13" height="9" rx="1.5" stroke="#fff" strokeWidth="1.6" fill="none" /><path d="m6 8.5 6 4 6-4" stroke="#fff" strokeWidth="1.6" fill="none" /></svg>;
    case "n8n":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="6" fill="#EA4B71" /><circle cx="6.5" cy="12" r="2" fill="#fff" /><circle cx="12" cy="8" r="2" fill="#fff" /><circle cx="17.5" cy="12" r="2" fill="#fff" /><circle cx="12" cy="16" r="2" fill="#fff" /><path d="M8 11 10.5 9M13.5 9 16 11M8 13l2.5 2M13.5 15 16 13" stroke="#fff" strokeWidth="1.2" /></svg>;
    case "news":
      return <svg viewBox="0 0 24 24" style={s} aria-hidden><rect width="24" height="24" rx="6" fill="#E2E8F0" /><path d="M7 8h10M7 12h10M7 16h6" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" /></svg>;
    default:
      return <Icon name="globe" size={size} />;
  }
}
