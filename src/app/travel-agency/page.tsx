import { AppShell } from "@/components/app-shell";
import { TravelAgencyBoard } from "@/components/travel-agency-board";

export default function TravelAgencyPage() {
  return (
    <AppShell activeSubItem="Travel Agency">
      <TravelAgencyBoard />
    </AppShell>
  );
}
