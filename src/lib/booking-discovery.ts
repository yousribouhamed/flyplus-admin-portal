import { STATUS, type Booking } from "@/data";

export type BookingStatusFilter = "all" | Booking["status"] | "failed";
export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";
export type ServiceType = "Door-to-Door" | "Door-to-Airport" | "Airport-to-Door";
export type DateFilterType = "booking" | "flight" | "service";
export type DateQuickFilter = "all" | "today" | "tomorrow" | "last7" | "last30" | "custom";
export type SortDirection = "asc" | "desc";
export type SortKey =
  | "bookingId"
  | "bookingDate"
  | "selectedServiceSlot"
  | "customerName"
  | "airline"
  | "serviceType"
  | "bookingStatus";

export interface BookingRow {
  booking: Booking;
  key: string;
  index: number;
  bookingReference: string;
  pnr: string;
  ticketNumber: string;
  customerEmail: string;
  additionalPassengers: number;
  totalPassengers: number;
  flight: {
    airline: string;
    flightNumber: string;
    flightTime: string;
    departureAirport: string;
    arrivalAirport: string;
  };
  serviceType: ServiceType;
  selectedServiceSlot: string;
  selectedServiceSlots: string[];
  displayLocation: string;
  pickupLocation: string | null;
  dropoffLocation: string | null;
  pickupCity: string;
  dropoffCity: string;
  paymentStatus: PaymentStatus;
  bookingTimestamp: number;
  flightTimestamp: number;
  serviceTimestamp: number;
  searchText: string;
}

const flightDetails = [
  { airline: "Saudi Airlines", flightNumber: "SV 4582", flightTime: "06:15 PM" },
  { airline: "Saudi Airlines", flightNumber: "SV 9811", flightTime: "02:40 PM" },
  { airline: "Saudi Airlines", flightNumber: "SV 3321", flightTime: "09:10 PM" },
  { airline: "Saudi Airlines", flightNumber: "SV 1047", flightTime: "11:25 AM" },
  { airline: "Saudi Airlines", flightNumber: "SV 7860", flightTime: "08:05 AM" },
  { airline: "Saudi Airlines", flightNumber: "SV 5529", flightTime: "10:55 PM" },
];

const departureAirports = [
  "King Abdulaziz International Airport",
  "Riyadh King Khalid International Airport",
  "Dammam King Fahd International Airport",
];

const arrivalAirports = [
  "King Khalid International Airport",
  "King Abdulaziz International Airport",
  "Prince Mohammad bin Abdulaziz Airport",
];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function getNormalizedSearch(value: string) {
  return normalize(value);
}

function getFlightDetails(index: number) {
  return flightDetails[index % flightDetails.length];
}

export function getServiceType(booking: Booking): ServiceType {
  if (booking.service === "Door to Door") return "Door-to-Door";
  return booking.service === "Departure" ? "Door-to-Airport" : "Airport-to-Door";
}

function getSelectedServiceSlot(booking: Booking) {
  if (booking.service === "Door to Door") return `Pickup ${booking.time} · Drop-off ${booking.time}`;
  return `${booking.service === "Arrival" ? "Pickup" : "Drop-off"} ${booking.time}`;
}

function getSelectedServiceSlots(booking: Booking, index: number) {
  const primarySlot = getSelectedServiceSlot(booking);

  // Demo multi-slot bookings mirror the grouped pickup case supported by the table.
  if (booking.service !== "Arrival" || index % 4 !== 0) return [primarySlot];

  const additionalPickupTimes = index % 8 === 0
    ? ["06:00 PM", "08:30 PM"]
    : ["04:30 PM"];

  return [primarySlot, ...additionalPickupTimes.map((time) => `Pickup ${time}`)];
}

const hotelLocations = [
  "Shangri-La Jeddah, Jeddah",
  "The Ritz-Carlton, Jeddah",
  "Movenpick Hotel City Star, Jeddah",
  "Hilton Jeddah, Jeddah",
];

function getBookingLocations(booking: Booking, index: number) {
  if (booking.service === "Door to Door") {
    return {
      pickupLocation: hotelLocations[index % hotelLocations.length],
      dropoffLocation: "Al Hamra District, Jeddah",
    };
  }

  if (booking.service === "Arrival") {
    return {
      pickupLocation: hotelLocations[index % hotelLocations.length],
      dropoffLocation: null,
    };
  }

  return {
    pickupLocation: null,
    dropoffLocation: "King Abdulaziz International Airport, Jeddah",
  };
}

function getPaymentStatus(booking: Booking): PaymentStatus {
  if (booking.status === "pending") return "pending";
  if (booking.status === "cancelled") return "refunded";
  return "paid";
}

function getEmail(customer: string) {
  return `${customer.toLowerCase().replace(/\s+/g, ".")}@flyplus.test`;
}

export function getBookingTimestamp(booking: Booking) {
  const timestamp = Date.parse(`${booking.date} ${booking.time}`);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export function createBookingRow(booking: Booking, index: number): BookingRow {
  const flight = getFlightDetails(index);
  const serviceType = getServiceType(booking);
  const departureAirport = departureAirports[index % departureAirports.length];
  const arrivalAirport = arrivalAirports[index % arrivalAirports.length];
  const bookingReference = `FB-${booking.id}-${String(index + 1).padStart(3, "0")}`;
  const pnr = `PNR${booking.id}${index + 1}`;
  const ticketNumber = `TKT-${booking.id}-${index + 4100}`;
  const customerEmail = getEmail(booking.customer);
  const bookingTimestamp = getBookingTimestamp(booking);
  const selectedServiceSlots = getSelectedServiceSlots(booking, index);
  const locations = getBookingLocations(booking, index);
  const additionalPassengers = Math.max(0, Math.trunc(booking.additionalPassengers ?? 0));
  const row: Omit<BookingRow, "searchText"> = {
    booking,
    key: `${booking.id}-${booking.customer}-${index}`,
    index,
    bookingReference,
    pnr,
    ticketNumber,
    customerEmail,
    additionalPassengers,
    totalPassengers: 1 + additionalPassengers,
    flight: {
      ...flight,
      departureAirport,
      arrivalAirport,
    },
    serviceType,
    selectedServiceSlot: selectedServiceSlots[0],
    selectedServiceSlots,
    displayLocation: [locations.pickupLocation, locations.dropoffLocation].filter(Boolean).join(" · "),
    ...locations,
    pickupCity: "Jeddah",
    dropoffCity: index % 2 === 0 ? "Riyadh" : "Jeddah",
    paymentStatus: getPaymentStatus(booking),
    bookingTimestamp,
    flightTimestamp: bookingTimestamp,
    serviceTimestamp: bookingTimestamp,
  };

  return {
    ...row,
    searchText: normalize(
      [
        booking.id,
        bookingReference,
        row.pnr,
        row.ticketNumber,
        booking.customer,
        booking.phone,
        customerEmail,
        row.additionalPassengers,
        row.totalPassengers,
        flight.airline,
        flight.flightNumber,
        departureAirport,
        arrivalAirport,
        booking.pickup,
        booking.dropoff,
        row.displayLocation,
        ...row.selectedServiceSlots,
        row.pickupCity,
        row.dropoffCity,
        "airport",
        "city",
      ].join(" "),
    ),
  };
}

export function getSortValue(row: BookingRow, sortKey: SortKey) {
  switch (sortKey) {
    case "bookingId":
      return Number(row.booking.id) || row.booking.id;
    case "bookingDate":
      return row.bookingTimestamp;
    case "selectedServiceSlot":
      return row.serviceTimestamp;
    case "customerName":
      return row.booking.customer.toLowerCase();
    case "airline":
      return `${row.flight.airline} ${row.flight.flightNumber}`.toLowerCase();
    case "serviceType":
      return row.serviceType.toLowerCase();
    case "bookingStatus":
      return STATUS[row.booking.status].label.toLowerCase();
  }
}

export function compareSortValues(a: string | number, b: string | number) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

export function isRowInDateQuickFilter(row: BookingRow, type: DateFilterType, quick: DateQuickFilter) {
  if (quick === "all" || quick === "custom") return true;

  const source =
    type === "booking"
      ? row.bookingTimestamp
      : type === "flight"
        ? row.flightTimestamp
        : row.serviceTimestamp;
  if (!source) return false;

  const value = new Date(source);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const valueDay = new Date(value);
  valueDay.setHours(0, 0, 0, 0);
  const dayMs = 24 * 60 * 60 * 1000;
  const diffDays = Math.round((valueDay.getTime() - today.getTime()) / dayMs);

  if (quick === "today") return diffDays === 0;
  if (quick === "tomorrow") return diffDays === 1;
  if (quick === "last7") return diffDays <= 0 && diffDays >= -7;
  if (quick === "last30") return diffDays <= 0 && diffDays >= -30;
  return true;
}
