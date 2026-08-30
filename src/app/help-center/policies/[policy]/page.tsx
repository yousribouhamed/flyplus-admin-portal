import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PolicyDetailBoard } from "@/components/policy-detail-board";
import { HELP_POLICIES } from "@/data";

export default async function PolicyDetailPage({
  params,
}: {
  params: Promise<{ policy: string }>;
}) {
  const { policy } = await params;
  const policyIndex = Number(policy);
  const entry = Number.isInteger(policyIndex) ? HELP_POLICIES[policyIndex] : undefined;

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Help Center"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Help Center", href: "/help-center?tab=policies" },
        { label: entry.title },
      ]}
    >
      <PolicyDetailBoard policy={entry} policyIndex={policyIndex} />
    </AppShell>
  );
}
