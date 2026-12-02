import type { Metadata } from "next";
import { getLiveTrends } from "@/lib/db";
import { AutomationClient } from "@/components/automation/AutomationClient";

export const metadata: Metadata = { title: "Automation" };

export default async function AutomationPage() {
  const live = await getLiveTrends({ hours: 72, limit: 1 });
  return <AutomationClient live={live} />;
}
