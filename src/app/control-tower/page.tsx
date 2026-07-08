import { AppShell } from "@/components/app-shell";
import { ControlTowerBoard } from "@/components/control-tower-board";

export default function ControlTowerPage() {
  return (
    <AppShell activeSubItem="Control Tower">
      <ControlTowerBoard />
    </AppShell>
  );
}
