import { AppShell } from "@/components/app-shell";
import { LiveViewBoard } from "@/components/live-view-board";

export default function LiveViewPage() {
  return (
    <AppShell activeSubItem="Live View">
      <LiveViewBoard />
    </AppShell>
  );
}
