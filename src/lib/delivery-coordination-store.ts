export type ManagementSource = "customer" | "administrator" | "both";

export interface DeliveryCoordination {
  locationSource: ManagementSource;
  location: string;
  locationStatus: "Waiting for customer location" | "Location pending" | "Location confirmed";
  locationUpdatedAt: string;
  locationUpdatedBy: string;
  slotSource: ManagementSource;
  slot: string;
  slotStatus: "Waiting for slot selection" | "Slot pending" | "Slot confirmed";
  slotUpdatedAt: string;
  slotUpdatedBy: string;
}

export const sourceLabels: Record<ManagementSource, string> = {
  customer: "Customer",
  administrator: "Administrator",
  both: "Both",
};

export const deliverySlots = [
  "17 Jun 2026, 09:00-11:00",
  "17 Jun 2026, 13:00-15:00",
  "17 Jun 2026, 21:00-23:00",
];

export const initialCoordination: DeliveryCoordination = {
  locationSource: "both",
  location: "7421 King Fahd Rd, Al Olaya, Riyadh 12211",
  locationStatus: "Location confirmed",
  locationUpdatedAt: "03 Aug 2026, 14:32",
  locationUpdatedBy: "Customer - Before Concert",
  slotSource: "both",
  slot: "17 Jun 2026, 21:00-23:00",
  slotStatus: "Slot confirmed",
  slotUpdatedAt: "03 Aug 2026, 14:36",
  slotUpdatedBy: "Airport Admin - Yousri Bouhamed",
};

const STORAGE_KEY = "flyplus-delivery-coordination";

function readAll(): Record<string, DeliveryCoordination> {
  if (typeof window === "undefined") return {};

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/** Reads the coordination record for a booking, falling back to seed data if none was ever saved. */
export function readCoordination(bookingId: string, fallback: DeliveryCoordination = initialCoordination): DeliveryCoordination {
  const all = readAll();
  return all[bookingId] ?? fallback;
}

export function writeCoordination(bookingId: string, next: DeliveryCoordination) {
  if (typeof window === "undefined") return;
  const all = readAll();
  all[bookingId] = next;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}
