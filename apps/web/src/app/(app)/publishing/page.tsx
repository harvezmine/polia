import type { Metadata } from "next";
import { PublishingClient } from "@/components/publishing/PublishingClient";

export const metadata: Metadata = { title: "Publishing" };

export default async function PublishingPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const sp = await searchParams;
  return <PublishingClient openId={sp.d ?? null} />;
}
