import { notFound } from "next/navigation";
import { BookingLinkBoard } from "@/components/booking-link-board";
import { BOOKING_LINKS } from "@/data";

export default async function BookingLinkPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  const link = BOOKING_LINKS.find((item) => item.id === decodeURIComponent(bookingId));

  if (!link) notFound();

  return <BookingLinkBoard link={link} />;
}
