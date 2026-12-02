import type { Metadata } from "next";
import { getLiveTrends } from "@/lib/db";
import { ConnectorsClient } from "@/components/connectors/ConnectorsClient";

export const metadata: Metadata = { title: "Konektor" };

export default async function ConnectorsPage() {
  const live = await getLiveTrends({ hours: 72, limit: 1 });
  return <ConnectorsClient live={live} />;
}
