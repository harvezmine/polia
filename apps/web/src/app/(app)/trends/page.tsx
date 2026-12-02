import type { Metadata } from "next";
import { getLiveTrends } from "@/lib/db";
import { TrendsClient } from "@/components/trends/TrendsClient";

export const metadata: Metadata = { title: "Trend Research" };

export default async function TrendsPage({ searchParams }: { searchParams: Promise<{ cluster?: string }> }) {
  const [live, sp] = await Promise.all([getLiveTrends(), searchParams]);
  const c = sp.cluster != null ? Number(sp.cluster) : undefined;
  return <TrendsClient live={live} initialCluster={Number.isFinite(c) ? c : undefined} />;
}
