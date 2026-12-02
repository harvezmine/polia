import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, findUser } from "@/lib/session";
import { DemoProvider } from "@/lib/demo/store";
import { Shell } from "@/components/shell/Shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = findUser((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) redirect("/login");
  return (
    <DemoProvider user={user}>
      <Shell>{children}</Shell>
    </DemoProvider>
  );
}
