import { AddPolicyBoard } from "@/components/add-policy-board";
import { AppShell } from "@/components/app-shell";

export default function AddPolicyPage() {
  return (
    <AppShell
      activeSubItem="Help Center"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Help Center", href: "/help-center" },
        { label: "Add Policy" },
      ]}
    >
      <AddPolicyBoard />
    </AppShell>
  );
}
