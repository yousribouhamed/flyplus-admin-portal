import { CURRENT_SESSION } from "@/data";

/**
 * Whether the signed-in user is a Central Admin.
 *
 * There is no auth layer in the portal yet, so this is the single seam to
 * replace once real roles exist — flip it to a session lookup and every guard
 * below starts scoping Agency users to their own Agency's data.
 */
export const isCentralAdmin = true;

/**
 * Central Admin can open any Agency's booking. An Agency user can only open
 * bookings created by their own Agency.
 */
export function canAccessAgencyBooking(bookingAgency: string) {
  if (isCentralAdmin) return true;
  return bookingAgency === CURRENT_SESSION.agency;
}

/**
 * Whether the signed-in user may act on (edit, cancel, reassign) a booking.
 * Acting always requires access first.
 */
export function canManageAgencyBooking(bookingAgency: string) {
  return canAccessAgencyBooking(bookingAgency);
}

/** Copy shown when access is refused. Never expose "Unauthorized", 403, etc. */
export const accessRestrictedCopy = {
  title: "Access Restricted",
  booking: "You don't have permission to access this booking.",
  action: "You don't have permission to perform this action.",
};
