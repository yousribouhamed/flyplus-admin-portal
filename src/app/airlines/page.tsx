import { AppShell } from "@/components/app-shell";
import { AirlinesBoard } from "@/components/airlines-board";

export default function AirlinesPage() {
  return (
    <AppShell activeSubItem="Airlines">
      <AirlinesBoard />
    </AppShell>
  );
}
