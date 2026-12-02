import type { Metadata } from "next";
import { AuditClient } from "@/components/audit/AuditClient";

export const metadata: Metadata = { title: "Audit Log" };

export default function AuditPage() {
  return <AuditClient />;
}
