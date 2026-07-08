import { AppShell } from "@/components/app-shell";
import { HelpCenterBoard } from "@/components/help-center-board";

export default function HelpCenterPage() {
  return (
    <AppShell activeSubItem="Help Center">
      <HelpCenterBoard />
    </AppShell>
  );
}
