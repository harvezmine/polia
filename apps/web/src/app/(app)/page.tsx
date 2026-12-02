import { getLiveTrends } from "@/lib/db";
import { HomeClient } from "@/components/home/HomeClient";

export default async function HomePage() {
  const live = await getLiveTrends({ hours: 72, limit: 40 });
  return <HomeClient live={live} />;
}
