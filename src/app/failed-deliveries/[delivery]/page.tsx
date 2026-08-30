import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { FailedDeliveryDetailBoard } from "@/components/failed-delivery-detail-board";
import { FAILED_DELIVERIES } from "@/data";

interface FailedDeliveryDetailPageProps {
  params: Promise<{ delivery: string }>;
}

export default async function FailedDeliveryDetailPage({ params }: FailedDeliveryDetailPageProps) {
  const { delivery: deliveryParam } = await params;
  const decoded = decodeURIComponent(deliveryParam);
  const delivery = FAILED_DELIVERIES.find((item) => item.id === decoded);

  if (!delivery) {
    notFound();
  }

  return (
    <AppShell
      activeSubItem="Failed Deliveries"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Failed Deliveries", href: "/failed-deliveries" },
        { label: delivery.bookingId },
      ]}
    >
      <FailedDeliveryDetailBoard delivery={delivery} />
    </AppShell>
  );
}
