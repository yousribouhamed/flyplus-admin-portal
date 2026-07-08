import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { CustomerBookingDetailBoard } from "@/components/customer-booking-detail-board";
import { BOOKINGS } from "@/data";

export default async function CustomerBookingDetailPage({
  params,
}: {
  params: Promise<{ booking: string }>;
}) {
  const { booking } = await params;
  const bookingKey = decodeURIComponent(booking);
  const entry = BOOKINGS.map((item, index) => ({
    item,
    key: `${item.id}-${item.customer}-${index}`,
  })).find(({ key }) => key === bookingKey);

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Customer Booking"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Customer Booking", href: "/" },
        { label: "Control Tower Details" },
      ]}
    >
      <CustomerBookingDetailBoard booking={entry.item} />
    </AppShell>
  );
}
