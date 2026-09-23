export type StatusKey =
  | "completed"
  | "cancelled"
  | "pending"
  | "active"
  | "delivery";

export interface DashboardStat {
  key: "bookings" | "transit" | "risk" | "incidents";
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  tone: "brand" | "success" | "warning" | "critical";
}

export const DASHBOARD_STATS: DashboardStat[] = [
  { key: "bookings", label: "Total Bookings", value: "1,284", delta: "12.5%", positive: true, tone: "brand" },
  { key: "transit", label: "Bags in Transit", value: "340", delta: "4.2%", positive: true, tone: "success" },
  { key: "risk", label: "Flights at Risk", value: "4", delta: "2", positive: false, tone: "warning" },
  { key: "incidents", label: "Open Incidents", value: "11", delta: "3", positive: true, tone: "critical" },
];

export interface TrendPoint {
  label: string;
  value: number;
}

export const BOOKING_TREND: TrendPoint[] = [
  { label: "Mon", value: 182 },
  { label: "Tue", value: 214 },
  { label: "Wed", value: 168 },
  { label: "Thu", value: 243 },
  { label: "Fri", value: 291 },
  { label: "Sat", value: 256 },
  { label: "Sun", value: 324 },
];

export interface Booking {
  id: string;
  time: string;
  date: string;
  customer: string;
  phone: string;
  additionalPassengers?: number;
  bags: number;
  status: StatusKey;
  organization: string;
  service: string;
  pickup: string;
  dropoff: string;
}

export type ControlTowerStage =
  | "Hotel"
  | "Warehouse"
  | "Screening"
  | "Loaded"
  | "Airport";

export const CONTROL_TOWER_STAGES: ControlTowerStage[] = [
  "Hotel",
  "Warehouse",
  "Screening",
  "Loaded",
  "Airport",
];

export type ControlTowerRisk = "on-track" | "at-risk" | "critical";

export interface ControlFlight {
  flight: string;
  airline: string;
  stage: ControlTowerStage;
  std: string;
  pickups: string[];
  batches: number;
  pax: number;
  expectedBags: number;
  actualBags: number;
  exceptions: number;
  status: ControlTowerRisk;
}

export interface ControlTowerMetric {
  key: string;
  label: string;
  value: number;
  tone: "neutral" | "warning" | "critical";
}

export const CONTROL_TOWER_METRICS: ControlTowerMetric[] = [
  { key: "flights", label: "Flights in Window", value: 7, tone: "neutral" },
  { key: "expected", label: "Expected Bags", value: 2378, tone: "neutral" },
  { key: "actual", label: "Actual Bags", value: 340, tone: "neutral" },
  { key: "hotel", label: "Entered at Hotel", value: 1762, tone: "neutral" },
  { key: "warehouse", label: "At Warehouse", value: 1555, tone: "neutral" },
  { key: "screened", label: "Screened", value: 1250, tone: "neutral" },
  { key: "risk", label: "Flights at Risk", value: 4, tone: "warning" },
  { key: "exceptions", label: "Exceptions Open", value: 11, tone: "critical" },
];

export const CONTROL_FLIGHTS: ControlFlight[] = [
  {
    flight: "EK203",
    airline: "Emirates",
    stage: "Hotel",
    std: "08:30",
    pickups: ["Hilton Hotel", "Marriott International", "The Ritz-Carlton"],
    batches: 5,
    pax: 2,
    expectedBags: 486,
    actualBags: 512,
    exceptions: 2,
    status: "on-track",
  },
  {
    flight: "QR901",
    airline: "Qatar Airways",
    stage: "Warehouse",
    std: "16:10",
    pickups: ["Hotel Astra", "The Grand Zenith"],
    batches: 5,
    pax: 2,
    expectedBags: 486,
    actualBags: 512,
    exceptions: 2,
    status: "at-risk",
  },
  {
    flight: "QR902",
    airline: "Emirates",
    stage: "Loaded",
    std: "07:00",
    pickups: ["Hotel Seraphina", "The Azure Shores"],
    batches: 5,
    pax: 2,
    expectedBags: 486,
    actualBags: 512,
    exceptions: 2,
    status: "at-risk",
  },
  {
    flight: "QR903",
    airline: "British Airways",
    stage: "Airport",
    std: "19:45",
    pickups: [
      "Lumina",
      "The Obsidian Peak Lodge",
      "Cloud Nine Suites",
      "Velvet Harbour",
      "Aurora Grand",
    ],
    batches: 5,
    pax: 2,
    expectedBags: 486,
    actualBags: 512,
    exceptions: 2,
    status: "at-risk",
  },
  {
    flight: "QR904",
    airline: "Lufthansa",
    stage: "Hotel",
    std: "19:45",
    pickups: ["Hotel Nightingale", "The Emerald Valley Inn"],
    batches: 5,
    pax: 2,
    expectedBags: 486,
    actualBags: 512,
    exceptions: 2,
    status: "at-risk",
  },
  {
    flight: "EY440",
    airline: "Etihad Airways",
    stage: "Screening",
    std: "21:55",
    pickups: ["Hotel Zephyr", "The Crimson Sands Resort"],
    batches: 5,
    pax: 2,
    expectedBags: 486,
    actualBags: 512,
    exceptions: 2,
    status: "critical",
  },
];

export type StageTone = "warning" | "info" | "neutral" | "success" | "amber";

export interface StageDistribution {
  stage: string;
  count: number;
  current: number;
  total: number;
  tone: StageTone;
}

export interface SlaCutoff {
  label: string;
  value: string;
}

export type PassengerBagStatus = "processed" | "in-transit" | "pending";

export interface FlightPassenger {
  name: string;
  passport: string;
  weight: string;
  bagsEntered: number;
  status: PassengerBagStatus;
}

export type BatchStatus = "in-progress" | "completed" | "delayed";

export interface FlightBatch {
  id: string;
  pickups: string[];
  expected: number;
  actual: number;
  warehouse: number;
  screened: number;
  airport: number;
  status: BatchStatus;
}

export interface ControlFlightDetail {
  flight: string;
  airline: string;
  std: string;
  date: string;
  pax: number;
  expectedBags: number;
  actualBags: number;
  screened: number;
  status: ControlTowerRisk;
  slaRemaining: string;
  passengersCount: number;
  bagsCount: number;
  generatedAt: string;
  stages: StageDistribution[];
  cutoffs: SlaCutoff[];
  passengers: FlightPassenger[];
  batches: FlightBatch[];
}

export function getControlFlightDetail(code: string): ControlFlightDetail | undefined {
  const flight = CONTROL_FLIGHTS.find((f) => f.flight === code);
  if (!flight) return undefined;

  return {
    flight: flight.flight,
    airline: flight.airline,
    std: flight.std,
    date: "2026-03-06",
    pax: 312,
    expectedBags: 468,
    actualBags: 450,
    screened: 85,
    status: flight.status,
    slaRemaining: "3h 42m",
    passengersCount: 6,
    bagsCount: 12,
    generatedAt: "04:56 AM",
    passengers: [
      { name: "Rami Bouhamed", passport: "278593016", weight: "45.2 kg", bagsEntered: 3, status: "processed" },
      { name: "Diabala Jhon", passport: "385967402", weight: "50.1 kg", bagsEntered: 2, status: "in-transit" },
      { name: "Riyadh Mehrez", passport: "109275836", weight: "60.0 kg", bagsEntered: 1, status: "pending" },
      { name: "Sara Lin", passport: "664208173", weight: "38.7 kg", bagsEntered: 2, status: "processed" },
      { name: "Noah Bennett", passport: "902471558", weight: "72.4 kg", bagsEntered: 4, status: "in-transit" },
      { name: "Elena Popescu", passport: "531780264", weight: "29.9 kg", bagsEntered: 1, status: "processed" },
    ],
    batches: [
      { id: "BCH-001", pickups: ["Hilton Hotel", "Marriott International", "The Grand Vista Resort", "Cloud Nine Suites", "Velvet Harbour", "Aurora Grand"], expected: 10, actual: 8, warehouse: 8, screened: 6, airport: 4, status: "in-progress" },
      { id: "BCH-002", pickups: ["The Luxe Retreat", "The Oceanview Inn"], expected: 10, actual: 8, warehouse: 8, screened: 6, airport: 4, status: "in-progress" },
      { id: "BCH-003", pickups: ["The Skyline Hotel", "The Serene Lodge", "The Emerald Palace"], expected: 10, actual: 8, warehouse: 8, screened: 6, airport: 4, status: "completed" },
      { id: "BCH-004", pickups: ["The Urban Oasis", "The Tranquil Escape", "The Coastal Haven", "Rosewood Stay"], expected: 10, actual: 8, warehouse: 8, screened: 6, airport: 4, status: "completed" },
      { id: "BCH-005", pickups: ["The Regal Inn", "The Harmony Suites", "The Majestic Heights", "Palm Court", "Cedar Lodge", "Bayfront Hotel"], expected: 10, actual: 8, warehouse: 8, screened: 6, airport: 4, status: "delayed" },
    ],
    stages: [
      { stage: "Hotel Entry", count: 7, current: 3, total: 12, tone: "warning" },
      { stage: "Warehouse", count: 5, current: 14, total: 240, tone: "info" },
      { stage: "Screening", count: 3, current: 3, total: 12, tone: "neutral" },
      { stage: "At Airport", count: 2, current: 3, total: 12, tone: "success" },
      { stage: "Loaded", count: 3, current: 3, total: 12, tone: "amber" },
    ],
    cutoffs: [
      { label: "Until flight departure cutoff", value: "3h 42m" },
      { label: "Warehouse Cutoff", value: "in 1h 30m" },
      { label: "Screening Cutoff", value: "in 2h 15m" },
      { label: "Loading Cutoff", value: "in 3h 00m" },
    ],
  };
}

export type DriverAvailability = "on-job" | "idle";

export type LiveTaskStatus = "pending" | "in-progress" | "completed";

export interface LiveJobTask {
  id: string;
  type: string;
  bookingId: string;
  bookingType: string;
  status: LiveTaskStatus;
}

export interface LiveJob {
  id: string;
  tasks: LiveJobTask[];
}

export interface LiveDriver {
  id: string;
  driverId: string;
  name: string;
  avatar: string;
  vehicle: string;
  availability: DriverAvailability;
  bookingId?: string;
  eta?: string;
  pickup?: string;
  dropoff?: string;
  job?: LiveJob;
  lat: number;
  lng: number;
  locationLabel: string;
}

export const LIVE_DRIVERS: LiveDriver[] = [
  {
    id: "d1",
    driverId: "847",
    name: "Omar Haddad",
    avatar: "https://i.pravatar.cc/80?img=12",
    vehicle: "Toyota Hiace · D 34821",
    availability: "on-job",
    bookingId: "875011",
    eta: "12 min",
    pickup: "Tawam Hospital",
    dropoff: "Al Ain Intl Airport",
    job: {
      id: "193581",
      tasks: [
        {
          id: "0523",
          type: "Pickup from customer",
          bookingId: "470",
          bookingType: "Door to Airport · Departure service",
          status: "pending",
        },
        {
          id: "0524",
          type: "Delivery to airport",
          bookingId: "470",
          bookingType: "Door to Airport · Departure service",
          status: "pending",
        },
      ],
    },
    lat: 24.2471,
    lng: 55.709,
    locationLabel: "Tawam Roundabout",
  },
  {
    id: "d2",
    driverId: "512",
    name: "Yusuf Rahman",
    avatar: "https://i.pravatar.cc/80?img=33",
    vehicle: "Ford Transit · D 11204",
    availability: "on-job",
    bookingId: "875042",
    eta: "5 min",
    pickup: "College of Medicine",
    dropoff: "Hilton Al Ain",
    job: {
      id: "193604",
      tasks: [
        {
          id: "0531",
          type: "Pickup from customer",
          bookingId: "875042",
          bookingType: "Door to Door · Arrival service",
          status: "in-progress",
        },
        {
          id: "0532",
          type: "Deliver to customer",
          bookingId: "875042",
          bookingType: "Door to Door · Arrival service",
          status: "pending",
        },
      ],
    },
    lat: 24.2496,
    lng: 55.7061,
    locationLabel: "College of Medicine",
  },
  {
    id: "d3",
    driverId: "309",
    name: "Karim Nasser",
    avatar: "https://i.pravatar.cc/80?img=52",
    vehicle: "Toyota Hiace · D 90573",
    availability: "on-job",
    bookingId: "874998",
    eta: "23 min",
    pickup: "Al Ain Hospital",
    dropoff: "Rotana Al Ain",
    job: {
      id: "193612",
      tasks: [
        {
          id: "0540",
          type: "Pickup from airport",
          bookingId: "874998",
          bookingType: "Airport to Door · Arrival service",
          status: "in-progress",
        },
      ],
    },
    lat: 24.2439,
    lng: 55.7038,
    locationLabel: "Al Ain Hospital",
  },
  {
    id: "d4",
    driverId: "128",
    name: "Bilal Aziz",
    avatar: "https://i.pravatar.cc/80?img=15",
    vehicle: "Nissan Urvan · D 45120",
    availability: "on-job",
    bookingId: "875077",
    eta: "18 min",
    pickup: "Escena Cafe",
    dropoff: "Al Ain Mall",
    job: {
      id: "193628",
      tasks: [
        {
          id: "0548",
          type: "Deliver to customer",
          bookingId: "875077",
          bookingType: "Door to Door · Departure service",
          status: "pending",
        },
      ],
    },
    lat: 24.2452,
    lng: 55.7142,
    locationLabel: "Al Azhar St",
  },
  {
    id: "d5",
    driverId: "674",
    name: "Tariq Salim",
    avatar: "https://i.pravatar.cc/80?img=8",
    vehicle: "Toyota Hiace · D 22087",
    availability: "idle",
    lat: 24.2405,
    lng: 55.7095,
    locationLabel: "Khalifa Bin Zayed St",
  },
  {
    id: "d6",
    driverId: "901",
    name: "Sami Farah",
    avatar: "https://i.pravatar.cc/80?img=60",
    vehicle: "Ford Transit · D 77410",
    availability: "idle",
    lat: 24.2518,
    lng: 55.712,
    locationLabel: "Tawam St",
  },
];

export type IncidentStage = "new" | "open" | "in-progress" | "closed" | "on-hold";
export type IncidentSeverity = "Critical" | "Major" | "Minor";

export interface Incident {
  id: string;
  type: string;
  relatedId: string;
  relatedType: string;
  user: string;
  active: boolean;
  date: string;
  severity: IncidentSeverity;
  stage: IncidentStage;
  description?: string;
  photos?: string[];
}

export const INCIDENTS: Incident[] = [
  { id: "Table Data", type: "Vehicle Breakdown", relatedId: "0", relatedType: "None", user: "Table Data", active: true, date: "August 5, 2026", severity: "Critical", stage: "new" },
  { id: "Table Data", type: "Vehicle Breakdown", relatedId: "0", relatedType: "None", user: "Table Data", active: true, date: "August 12, 2026", severity: "Minor", stage: "open" },
  { id: "Table Data", type: "Vehicle Breakdown", relatedId: "0", relatedType: "None", user: "Table Data", active: true, date: "August 19, 2026", severity: "Critical", stage: "in-progress" },
  { id: "Table Data", type: "Vehicle Breakdown", relatedId: "0", relatedType: "None", user: "Table Data", active: true, date: "August 23, 2026", severity: "Critical", stage: "closed" },
  { id: "Table Data", type: "Vehicle Breakdown", relatedId: "0", relatedType: "None", user: "Table Data", active: true, date: "August 29, 2026", severity: "Minor", stage: "on-hold" },
  { id: "Table Data", type: "Vehicle Breakdown", relatedId: "0", relatedType: "None", user: "Table Data", active: true, date: "August 31, 2026", severity: "Minor", stage: "new" },
];

export interface ServiceCoverage {
  id: string;
  type: "Individual" | "Group";
  airport: string;
  location: string;
  radius: number;
  serviceType: "Pickup" | "Dropoff";
  inCityRadius: number;
}

export const SERVICE_COVERAGE: ServiceCoverage[] = [
  { id: "coverage-1", type: "Individual", airport: "Prince Mohammad Bin Abdulaziz International Airport", location: "Jeddah", radius: 30, serviceType: "Pickup", inCityRadius: 20 },
  { id: "coverage-2", type: "Group", airport: "Al-Ahsa International Airport", location: "Damma", radius: 14, serviceType: "Pickup", inCityRadius: 10 },
  { id: "coverage-3", type: "Group", airport: "Ta'if Regional Airport", location: "Taif", radius: 120, serviceType: "Dropoff", inCityRadius: 20 },
  { id: "coverage-4", type: "Individual", airport: "Gassim Airport", location: "Mecca", radius: 60, serviceType: "Pickup", inCityRadius: 20 },
  { id: "coverage-5", type: "Individual", airport: "Ha'il International Airport", location: "Meddinah", radius: 45, serviceType: "Dropoff", inCityRadius: 20 },
  { id: "coverage-6", type: "Individual", airport: "Abha International Airport", location: "Riyadh", radius: 25, serviceType: "Pickup", inCityRadius: 15 },
];

export type UserStatus = "active" | "inactive";

export interface User {
  type: "Individual" | "Group";
  name: string;
  contact: string;
  nationality: string;
  status: UserStatus;
  role: string;
}

export const USERS: User[] = [
  { type: "Individual", name: "Alex Thompson", contact: "555-0101", nationality: "Brazilian", status: "active", role: "Admin" },
  { type: "Group", name: "Mia Williams", contact: "555-0102", nationality: "Japanese", status: "active", role: "Admin" },
  { type: "Group", name: "Ethan Martinez", contact: "555-0103", nationality: "Kenyan", status: "inactive", role: "Super Admin" },
  { type: "Individual", name: "Chloe Garcia", contact: "555-0104", nationality: "Swedish", status: "active", role: "Admin" },
  { type: "Individual", name: "James Rodriguez", contact: "555-0105", nationality: "Indian", status: "active", role: "Super Admin" },
  { type: "Individual", name: "Zoe Lewis", contact: "555-0106", nationality: "Mexican", status: "active", role: "Super Admin" },
];

export interface Role {
  name: string;
  description: string;
  users: number;
}

export const ROLES: Role[] = [
  { name: "Admin", description: "Global Access to all functionality", users: 5 },
  { name: "Driver", description: "Can Manage all airports", users: 12 },
  { name: "Left Behind Admin", description: "Global Access to all functionality", users: 2 },
  { name: "Super Admin", description: "Oversees all administrative functions.", users: 3 },
  { name: "Mover", description: "Can modify and delete any content.", users: 8 },
  { name: "Manager", description: "Manages team members and projects.", users: 15 },
];

export type AgentRole = "Driver" | "Mover" | "Check-in desk" | "Travel Agent";
export type AgentStatus = "active" | "inactive" | "pending";

export interface Agent {
  id: string;
  name: string;
  contact: string;
  status: AgentStatus;
  nationality: string;
  service: string;
  role: AgentRole;
}

export const AGENTS: Agent[] = [
  { id: "8432", name: "Amara Okoro", contact: "0538472910", status: "active", nationality: "Nigerian", service: "Baggage Assistance", role: "Travel Agent" },
  { id: "1987", name: "Liam Chen", contact: "0591738264", status: "active", nationality: "Chinese", service: "Baggage Assistance", role: "Travel Agent" },
  { id: "5623", name: "Sofia Rossi", contact: "0502938475", status: "inactive", nationality: "Italian", service: "Baggage Assistance", role: "Travel Agent" },
  { id: "9014", name: "Javier Garcia", contact: "0563847291", status: "active", nationality: "Spanish", service: "Baggage Assistance", role: "Travel Agent" },
  { id: "2358", name: "Isabella Dubois", contact: "0549283746", status: "pending", nationality: "French", service: "Baggage Assistance", role: "Travel Agent" },
  { id: "7741", name: "Kenji Tanaka", contact: "0581928374", status: "active", nationality: "Japanese", service: "Baggage Assistance", role: "Travel Agent" },
  { id: "3095", name: "Fatima Al-Sayed", contact: "0527364589", status: "inactive", nationality: "Egyptian", service: "Baggage Assistance", role: "Travel Agent" },
  { id: "4471", name: "Marcus Reid", contact: "0554120983", status: "active", nationality: "British", service: "Pickup & Drop-off", role: "Driver" },
  { id: "6620", name: "Diego Morales", contact: "0538810274", status: "active", nationality: "Mexican", service: "Pickup & Drop-off", role: "Driver" },
  { id: "8890", name: "Omar Haddad", contact: "0509273641", status: "pending", nationality: "Jordanian", service: "Pickup & Drop-off", role: "Driver" },
  { id: "1123", name: "Grace Muthoni", contact: "0567182930", status: "active", nationality: "Kenyan", service: "Bag Handling", role: "Mover" },
  { id: "2244", name: "Ivan Petrov", contact: "0512039485", status: "inactive", nationality: "Russian", service: "Bag Handling", role: "Mover" },
  { id: "3311", name: "Noor Rahman", contact: "0598374651", status: "active", nationality: "Bangladeshi", service: "Desk Check-in", role: "Check-in desk" },
  { id: "5578", name: "Elena Popescu", contact: "0521837465", status: "active", nationality: "Romanian", service: "Desk Check-in", role: "Check-in desk" },
];

export type VehicleStatus = "active" | "inactive";

export interface Vehicle {
  plate: string;
  type: string;
  name: string;
  cities: string;
  status: VehicleStatus;
}

export const VEHICLES: Vehicle[] = [
  { plate: "KTY-789", type: "Hatchback", name: "Silverbolt", cities: "Jeddah, Riyadh ...", status: "active" },
  { plate: "VBN-234", type: "Sedan", name: "Roadrunner", cities: "Jeddah, Riyadh ...", status: "active" },
  { plate: "RFG-234", type: "SUV", name: "Thunderbird", cities: "Jeddah, Riyadh ...", status: "active" },
  { plate: "YUI-908", type: "SUV", name: "Black Stallion", cities: "Jeddah, Riyadh ...", status: "inactive" },
  { plate: "QWE-324", type: "Cross SUV", name: "Night Hawk", cities: "Jeddah, Riyadh ...", status: "active" },
  { plate: "ZXC-678", type: "Van", name: "Blue Streak", cities: "Jeddah, Riyadh ...", status: "active" },
];

export type TravelAgencyStatus = "active" | "inactive";

/** How an Agency uses Fly+ services. Existing agencies default to "Travel Agency". */
export type AgencyType = "Travel Agency" | "Service Partner";

export const AGENCY_TYPES: AgencyType[] = ["Travel Agency", "Service Partner"];

/** Door to Airport, Airport to Door, Door to Door. D2D carries no flight. */
export type BookingService = "D2A" | "A2D" | "D2D";

export const bookingServiceLabels: Record<BookingService, string> = {
  D2A: "Door to Airport",
  A2D: "Airport to Door",
  D2D: "Door to Door",
};

/** Booking options and services available to an Agency. */
export interface AgencyCapabilities {
  individualBooking: boolean;
  groupBooking: boolean;
  d2a: boolean;
  a2d: boolean;
  d2d: boolean;
}

export const travelAgencyCapabilities: AgencyCapabilities = {
  individualBooking: true,
  groupBooking: true,
  d2a: true,
  a2d: true,
  d2d: true,
};

export const servicePartnerCapabilities: AgencyCapabilities = {
  individualBooking: true,
  groupBooking: false,
  d2a: true,
  a2d: true,
  d2d: true,
};

export interface TravelAgency {
  agency: string;
  branch: string;
  country: string;
  city: string;
  status: TravelAgencyStatus;
  contact: string;
  agencyType: AgencyType;
  capabilities: AgencyCapabilities;
}

export const TRAVEL_AGENCIES: TravelAgency[] = [
  { agency: "SGS", branch: "Jeddah Operations", country: "Saudi Arabia", city: "Jeddah", status: "active", contact: "Rania Al-Harbi", agencyType: "Service Partner", capabilities: servicePartnerCapabilities },
  { agency: "Horizon Travels", branch: "Sunrise District", country: "United States", city: "Riyadh", status: "active", contact: "David Chen", agencyType: "Travel Agency", capabilities: travelAgencyCapabilities },
  { agency: "Global Getaways Inc.", branch: "London Central", country: "United Kingdom", city: "Jeddah", status: "active", contact: "Fatima Al-Fassi", agencyType: "Travel Agency", capabilities: travelAgencyCapabilities },
  { agency: "Venture Expeditions", branch: "Evergreen Park", country: "Canada", city: "Dammam/Khobar", status: "inactive", contact: "John Smith", agencyType: "Travel Agency", capabilities: travelAgencyCapabilities },
  { agency: "SoloSphere Journeys", branch: "Metropolis Tower", country: "Australia", city: "Mecca", status: "active", contact: "Isabella Rossi", agencyType: "Travel Agency", capabilities: travelAgencyCapabilities },
  { agency: "Apex Adventures", branch: "Summit Peak", country: "Germany", city: "Medina", status: "active", contact: "Kenji Tanaka", agencyType: "Travel Agency", capabilities: travelAgencyCapabilities },
  { agency: "Pioneer Pathfinders", branch: "Discovery Way", country: "France", city: "Taif", status: "active", contact: "Aisha Khan", agencyType: "Travel Agency", capabilities: travelAgencyCapabilities },
];

export type DeskStatus = "active" | "inactive";

export interface Desk {
  name: string;
  airport: string;
  type: string;
  employees: number;
  status: DeskStatus;
}

export const DESKS: Desk[] = [
  { name: "Terminal 5 (Domestic) Checkout-Desk", airport: "King Abdulaziz International Airport - Terminal 1", type: "Check-Out", employees: 142, status: "active" },
  { name: "Terminal 5 (Domestic) Checkout-Desk", airport: "King Abdulaziz International Airport - Terminal 1", type: "Check-Out", employees: 54, status: "inactive" },
  { name: "Terminal 5 (Domestic) Checkout-Desk", airport: "King Abdulaziz International Airport - Terminal 1", type: "Check-Out", employees: 96, status: "active" },
  { name: "Terminal 5 (Domestic) Checkout-Desk", airport: "King Abdulaziz International Airport - Terminal 1", type: "Check-Out", employees: 12, status: "active" },
  { name: "Terminal 5 (Domestic) Checkout-Desk", airport: "King Abdulaziz International Airport - Terminal 1", type: "Check-Out", employees: 75, status: "active" },
  { name: "Terminal 5 (Domestic) Checkout-Desk", airport: "King Abdulaziz International Airport - Terminal 1", type: "Check-Out", employees: 30, status: "active" },
];

export interface AirlineLink {
  name: string;
  iata: string;
  url: string;
  lastUpdated: string;
}

export const AIRLINE_LINKS: AirlineLink[] = [
  { name: "Silver Arrow", iata: "SA123", url: "https://silverarrow.example/ops", lastUpdated: "10/12/2024" },
  { name: "Golden Falcon", iata: "GF456", url: "https://goldenfalcon.example/ops", lastUpdated: "02/22/2024" },
  { name: "Azure Wing", iata: "AW789", url: "https://azurewing.example/ops", lastUpdated: "01/01/2024" },
  { name: "Crimson Bird", iata: "CB012", url: "https://crimsonbird.example/ops", lastUpdated: "09/16/2023" },
  { name: "Ivory Cloud", iata: "IC345", url: "https://ivorycloud.example/ops", lastUpdated: "04/28/2023" },
];

export interface ActivityLog {
  user: string;
  avatar: string;
  action: string;
  target: string;
  time: string;
}

export const ACTIVITY_LOGS: ActivityLog[] = [
  { user: "Ayax Gori", avatar: "https://i.pravatar.cc/80?img=13", action: "uploaded", target: "video-script.pdf", time: "3 min ago" },
  { user: "Maya Lin", avatar: "https://i.pravatar.cc/80?img=45", action: "shared", target: "design-proposal.docx", time: "5 min ago" },
  { user: "John Doe", avatar: "https://i.pravatar.cc/80?img=57", action: "commented on", target: "project-brief.docx", time: "10 min ago" },
  { user: "Sara Lee", avatar: "https://i.pravatar.cc/80?img=32", action: "completed", target: "user-research.pptx", time: "15 min ago" },
];

export type AgencyBookingStatus = "active" | "inactive";

/**
 * The signed-in agent. Booking attribution (Created By User / Created By Agency)
 * is derived from this — the agent is never asked to pick their own Agency.
 * A real auth layer would supply this; swapping `agency` re-shapes the
 * Create Booking flow via that Agency's capabilities.
 */
export const CURRENT_SESSION = {
  agentName: "Rania Al-Harbi",
  agency: "SGS",
  bookingChannel: "Agency Portal",
};

export interface AgencyBooking {
  /** Reference shown in the bookings table and quoted to the agency. */
  id: string;
  /** Individual or Group — "Group" replaces the former "Group Representative" wording. */
  bookingMode: "Individual" | "Group";
  name: string;
  phone: string;
  /** When the booking was created. */
  bookingDate: string;
  bookingTime: string;
  service: BookingService;
  /** Flight reference, or "—" for D2D which carries no flight. */
  flights: string;
  /** Flight departure, or "—" for D2D. */
  flightTime: string;
  status: AgencyBookingStatus;
  bags: number;
  /** Total passengers travelling — 1 for Individual, the manifest size for Group. */
  passengers: number;
  /** Agency that created the booking — derived from the logged-in agent, never chosen. */
  agency: string;
  createdBy: string;
  bookingChannel: string;
}

export type JobTaskStatus =
  | "cancelled"
  | "in-progress"
  | "complete"
  | "out-for-delivery";

export interface JobTask {
  jobId: string;
  createdAt: string;
  assignedType: "Driver" | "Mover";
  agentId: string;
  status: JobTaskStatus;
  assignedAgent: string;
}

export interface JobTaskDetail {
  assignedTo: string;
  agentId: string;
  status: "Active";
  tasks: Array<{
    taskId: string;
    taskName: string;
    bookingId: string;
    bags: number;
    status: "Cancelled";
  }>;
}

export type LeftBehindStatus = "completed" | "cancelled" | "in-progress";

export interface LeftBehindBag {
  tracerId: string;
  imageUrl: string;
}

export interface LeftBehindRequest {
  tracerId: string;
  passportNumber?: string;
  cost: string;
  bookingId: string;
  customer: string;
  phone: string;
  status: LeftBehindStatus;
  bags: number;
  organization: string;
  airport: string;
  pickup: string;
  dropoff: string;
  bagItems?: LeftBehindBag[];
}

export interface HelpPolicy {
  title: string;
  status: "Published";
  version: string;
  description: string;
  effective: string;
  created: string;
  lastModified: string;
  sections: Array<{
    title: string;
    body: string;
  }>;
}

export interface HelpFaq {
  question: string;
  answer?: string;
  bullets?: string[];
}

export interface HelpContact {
  title: string;
  value: string;
  tag: string;
  type: "email" | "phone" | "website";
  status: "Active";
  created: string;
  lastModified: string;
}

export interface HelpArticle {
  category: string;
  title: string;
  description: string;
  content: string;
  status: "Draft" | "Published" | "Archived";
  updated: string;
  attachments: Array<{
    name: string;
    size: string;
    isActive: boolean;
  }>;
}

export type KnowledgeDocumentStatus = "active" | "inactive";

export interface KnowledgeDocument {
  title: string;
  description: string;
  tags: string[];
  category: string;
  categoryTone: "purple" | "blue" | "red" | "indigo" | "yellow" | "orange" | "green";
  language: "English" | "Arabic";
  version: string;
  status: KnowledgeDocumentStatus;
}

export const STATUS: Record<
  StatusKey,
  { label: string; text: string; bg: string; border: string }
> = {
  completed: { label: "Completed", text: "#28a138", bg: "#eaf6eb", border: "#6fc07a" },
  cancelled: { label: "Cancelled", text: "#d21c1c", bg: "#fbe8e8", border: "#e16767" },
  pending: { label: "Payment Pending", text: "#fe9a00", bg: "#ffebcc", border: "#ffc366" },
  active: { label: "Active", text: "#28a138", bg: "#eaf6eb", border: "#6fc07a" },
  delivery: { label: "Out for delivery", text: "#377ffa", bg: "#eff6ff", border: "#377ffa" },
};

export const BOOKINGS: Booking[] = [
  {
    id: "58961",
    time: "3:45 PM",
    date: "15 Mar 26",
    customer: "Aaliyah Khan",
    phone: "+441632478593",
    additionalPassengers: 2,
    bags: 2,
    status: "completed",
    organization: "Saudi Airlines",
    service: "Door to Door",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    id: "58961",
    time: "10:12 AM",
    date: "22 Jul 24",
    customer: "Zackary Webb",
    phone: "+441632753864",
    additionalPassengers: 0,
    bags: 5,
    status: "cancelled",
    organization: "Saudi Airlines",
    service: "Arrival",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    id: "58961",
    time: "11:15 AM",
    date: "12 Dec 26",
    customer: "Evelyn Moore",
    phone: "+441632857395",
    additionalPassengers: 1,
    bags: 1,
    status: "pending",
    organization: "Saudi Airlines",
    service: "Arrival",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    id: "58961",
    time: "02:45 PM",
    date: "03 Jan 28",
    customer: "Aiden Hughes",
    phone: "+441632285639",
    additionalPassengers: 3,
    bags: 12,
    status: "active",
    organization: "Saudi Airlines",
    service: "Arrival",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    id: "58961",
    time: "06:00 AM",
    date: "18 Feb 25",
    customer: "Skylar Ward",
    phone: "+441632394758",
    additionalPassengers: 2,
    bags: 6,
    status: "delivery",
    organization: "Saudi Airlines",
    service: "Arrival",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    id: "58961",
    time: "08:30 PM",
    date: "29 Apr 29",
    customer: "Eliana Carter",
    phone: "+441632958647",
    additionalPassengers: 0,
    bags: 9,
    status: "active",
    organization: "Saudi Airlines",
    service: "Arrival",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
];

export const AGENCY_BOOKINGS: AgencyBooking[] = [
  {
    id: "AB-10428",
    bookingMode: "Individual",
    name: "Alex Thompson",
    phone: "+966 50 412 8890",
    bookingDate: "Feb 20, 2026",
    bookingTime: "09:14 AM",
    service: "A2D",
    flights: "FP 4582",
    flightTime: "June 12, 2025 · 03:45",
    status: "active",
    bags: 3,
    passengers: 1,
    agency: "Horizon Travels",
    createdBy: "Ayax Bader",
    bookingChannel: "Agency Portal",
  },
  {
    id: "AB-10431",
    bookingMode: "Group",
    name: "Mia Williams",
    phone: "+966 55 903 2210",
    bookingDate: "Feb 20, 2026",
    bookingTime: "11:02 AM",
    service: "A2D",
    flights: "FP 9811",
    flightTime: "June 13, 2025 · 07:20",
    status: "active",
    bags: 2,
    passengers: 6,
    agency: "Global Getaways Inc.",
    createdBy: "Fatima Al-Fassi",
    bookingChannel: "Agency Portal",
  },
  {
    id: "AB-10436",
    bookingMode: "Individual",
    name: "Ethan Martinez",
    phone: "+966 53 288 4471",
    bookingDate: "Feb 21, 2026",
    bookingTime: "08:35 AM",
    service: "D2D",
    flights: "—",
    flightTime: "—",
    status: "inactive",
    bags: 10,
    passengers: 1,
    agency: "SGS",
    createdBy: "Rania Al-Harbi",
    bookingChannel: "Agency Portal",
  },
  {
    id: "AB-10440",
    bookingMode: "Individual",
    name: "Chloe Garcia",
    phone: "+966 56 771 0093",
    bookingDate: "Feb 21, 2026",
    bookingTime: "02:47 PM",
    service: "D2A",
    flights: "FP 1047",
    flightTime: "June 14, 2025 · 16:10",
    status: "active",
    bags: 12,
    passengers: 1,
    agency: "SGS",
    createdBy: "Rania Al-Harbi",
    bookingChannel: "Agency Portal",
  },
  {
    id: "AB-10447",
    bookingMode: "Individual",
    name: "James Rodriguez",
    phone: "+966 54 620 1188",
    bookingDate: "Feb 22, 2026",
    bookingTime: "10:19 AM",
    service: "D2A",
    flights: "FP 7860",
    flightTime: "June 15, 2025 · 05:55",
    status: "active",
    bags: 5,
    passengers: 1,
    agency: "Apex Adventures",
    createdBy: "Kenji Tanaka",
    bookingChannel: "Agency Portal",
  },
  {
    id: "AB-10452",
    bookingMode: "Individual",
    name: "Zoe Lewis",
    phone: "+966 59 334 7702",
    bookingDate: "Feb 23, 2026",
    bookingTime: "04:03 PM",
    service: "D2D",
    flights: "—",
    flightTime: "—",
    status: "active",
    bags: 45,
    passengers: 1,
    agency: "SGS",
    createdBy: "Rania Al-Harbi",
    bookingChannel: "Agency Portal",
  },
];

export const JOB_TASKS: JobTask[] = [
  {
    jobId: "7510960",
    createdAt: "04/02/2026",
    assignedType: "Driver",
    agentId: "847",
    status: "cancelled",
    assignedAgent: "N/A",
  },
  {
    jobId: "6717472",
    createdAt: "04/02/2026",
    assignedType: "Driver",
    agentId: "847",
    status: "in-progress",
    assignedAgent: "N/A",
  },
  {
    jobId: "7458822",
    createdAt: "04/02/2026",
    assignedType: "Driver",
    agentId: "847",
    status: "complete",
    assignedAgent: "N/A",
  },
  {
    jobId: "0913313",
    createdAt: "04/02/2026",
    assignedType: "Driver",
    agentId: "847",
    status: "complete",
    assignedAgent: "N/A",
  },
  {
    jobId: "0094811",
    createdAt: "04/02/2026",
    assignedType: "Driver",
    agentId: "847",
    status: "out-for-delivery",
    assignedAgent: "N/A",
  },
  {
    jobId: "9638205",
    createdAt: "04/02/2026",
    assignedType: "Driver",
    agentId: "847",
    status: "out-for-delivery",
    assignedAgent: "N/A",
  },
];

export const JOB_TASK_DETAIL: JobTaskDetail = {
  assignedTo: "Hina Tariq",
  agentId: "142",
  status: "Active",
  tasks: [
    {
      taskId: "3243",
      taskName: "Pickup From Customer",
      bookingId: "1265",
      bags: 13,
      status: "Cancelled",
    },
    {
      taskId: "3243",
      taskName: "Pickup From Customer",
      bookingId: "1265",
      bags: 13,
      status: "Cancelled",
    },
  ],
};

export const LEFT_BEHIND_REQUESTS: LeftBehindRequest[] = [
  {
    tracerId: "58961",
    passportNumber: "192278507",
    cost: "TBC",
    bookingId: "875011",
    customer: "Aaliyah Khan",
    phone: "+441632478593",
    status: "completed",
    bags: 2,
    organization: "Saudi Airlines",
    airport: "King Mohamed Airport",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
    bagItems: [
      { tracerId: "58961", imageUrl: "/bag-photo-navy.jpg" },
      { tracerId: "58962", imageUrl: "/bag-photo-black.jpg" },
    ],
  },
  {
    tracerId: "58961",
    cost: "TBC",
    bookingId: "875011",
    customer: "Zackary Webb",
    phone: "+441632753864",
    status: "cancelled",
    bags: 5,
    organization: "Saudi Airlines",
    airport: "King Mohamed Airport",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    tracerId: "58961",
    cost: "TBC",
    bookingId: "875011",
    customer: "Evelyn Moore",
    phone: "+441632857395",
    status: "in-progress",
    bags: 1,
    organization: "Saudi Airlines",
    airport: "King Mohamed Airport",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    tracerId: "58961",
    cost: "TBC",
    bookingId: "875011",
    customer: "Aiden Hughes",
    phone: "+441632285639",
    status: "cancelled",
    bags: 12,
    organization: "Saudi Airlines",
    airport: "King Mohamed Airport",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    tracerId: "58961",
    cost: "TBC",
    bookingId: "875011",
    customer: "Skylar Ward",
    phone: "+441632394758",
    status: "in-progress",
    bags: 6,
    organization: "Saudi Airlines",
    airport: "King Mohamed Airport",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    tracerId: "58961",
    cost: "TBC",
    bookingId: "875011",
    customer: "Eliana Carter",
    phone: "+441632958647",
    status: "cancelled",
    bags: 9,
    organization: "Saudi Airlines",
    airport: "King Mohamed Airport",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
];

export const HELP_POLICIES: HelpPolicy[] = [
  {
    title: "Terms of Service",
    status: "Published",
    version: "v3",
    description: "Rules and conditions governing the use of Fly+ services.",
    effective: "2026-01-15",
    created: "2025-06-01",
    lastModified: "2026-01-15",
    sections: [
      {
        title: "Using Fly+ Services",
        body: "Customers must provide accurate booking, passenger, flight, and baggage information. Service availability depends on the selected airport, operating hours, and the coverage available for the booking location.",
      },
      {
        title: "Bookings and Payments",
        body: "A booking is confirmed after the required details and payment have been accepted. Any changes, cancellations, or refunds are handled according to the conditions displayed for the selected service at the time of booking.",
      },
      {
        title: "Customer Responsibilities",
        body: "Customers are responsible for ensuring baggage is securely packed, correctly identified, and available at the agreed pickup point. Restricted or undeclared items may be refused in accordance with airport and carrier requirements.",
      },
    ],
  },
  {
    title: "Privacy Policy",
    status: "Published",
    version: "v2",
    description: "How we collect, use, and protect customer data.",
    effective: "2026-02-01",
    created: "2025-06-01",
    lastModified: "2026-02-01",
    sections: [
      {
        title: "Information We Collect",
        body: "We collect the customer, booking, contact, flight, payment, and baggage information required to arrange and support Fly+ services. Operational events may also be recorded to provide status updates and resolve incidents.",
      },
      {
        title: "How Information Is Used",
        body: "Information is used to process bookings, coordinate airport and delivery operations, communicate service updates, provide customer support, prevent misuse, and meet legal or regulatory obligations.",
      },
      {
        title: "Data Protection and Retention",
        body: "Access to personal information is limited to authorized personnel and service providers. Records are retained only for as long as needed for operational, legal, security, and reporting purposes.",
      },
    ],
  },
];

export const HELP_FAQS: HelpFaq[] = [
  {
    question: "Is there a fee for baggage delivery?",
    answer: "Yes, there is. The price decreases with each additional bag (all prices include VAT):",
    bullets: [
      "The first bag will cost you SAR 75.00.",
      "The second bag will cost you SAR 35.00.",
      "Any additional bag will cost you SAR 20.00.",
    ],
  },
  { question: "Can I pay in person or is online booking mandatory?" },
  { question: "What are the weight and size restrictions for baggage delivery?" },
  { question: "I booked the service but no longer need it. Can I ask for a refund?" },
  { question: "After booking, can I add additional bags or change the timings?" },
  { question: "After booking, can I change my location?" },
];

export const HELP_CONTACTS: HelpContact[] = [
  {
    title: "Support email",
    value: "support@flyplus.com",
    tag: "Email",
    type: "email",
    status: "Active",
    created: "2025-06-01",
    lastModified: "2026-03-12",
  },
  {
    title: "Phone number",
    value: "+1 (800) 555-0142",
    tag: "Phone",
    type: "phone",
    status: "Active",
    created: "2025-06-01",
    lastModified: "2026-02-18",
  },
  {
    title: "Claims email",
    value: "claims@flyplus.com",
    tag: "Claims Email",
    type: "email",
    status: "Active",
    created: "2025-08-14",
    lastModified: "2026-04-03",
  },
  {
    title: "Help website",
    value: "https://help.flyplus.com",
    tag: "Website / Link",
    type: "website",
    status: "Active",
    created: "2025-06-01",
    lastModified: "2026-01-22",
  },
];

export const HELP_ARTICLES: HelpArticle[] = [
  {
    category: "Luggage",
    title: "Traveling with Special Baggage",
    description:
      "Learn how to prepare oversized, fragile, and special items for travel. Review the latest health requirements and regional regulations before your trip to avoid delays at the airport.",
    content:
      "Special baggage includes oversized, fragile, sporting, and mobility items that need additional handling. Confirm the airline requirements before travel, label every item clearly, and arrive early enough for inspection and acceptance. Keep supporting documents available throughout the journey.",
    status: "Published",
    updated: "2026-05-18",
    attachments: [
      { name: "special-baggage-guide.pdf", size: "2.4 MB", isActive: true },
      { name: "restricted-items-reference.pdf", size: "1.1 MB", isActive: true },
    ],
  },
  {
    category: "Payments",
    title: "Refunds & Cancellations",
    description:
      "Understand how refunds are processed, the cancellation windows for each booking type, and how to request a reschedule. Download the full policy for detailed terms.",
    content:
      "Refund eligibility depends on the booking status and the time remaining before service. Administrators should verify the payment reference, cancellation reason, and applicable fee before approving a request.",
    status: "Published",
    updated: "2026-04-30",
    attachments: [
      { name: "refund-and-cancellation-policy.pdf", size: "860 KB", isActive: true },
    ],
  },
  {
    category: "General",
    title: "Airport Pickup Checklist",
    description:
      "A quick checklist to make your airport pickup smooth: required documents, where to meet your driver, and what to do if your flight is delayed.",
    content:
      "Confirm the arrival terminal, keep the booking reference ready, and check the designated meeting point before leaving the baggage hall. Report flight delays as soon as possible so the pickup slot can be reviewed.",
    status: "Draft",
    updated: "2026-06-02",
    attachments: [],
  },
];

export const KNOWLEDGE_DOCUMENTS: KnowledgeDocument[] = [
  {
    title: "Baggage Size Restrictions - International Flights",
    description: "Complete guide on international baggage size limits and weight restrictions",
    tags: ["International", "Size", "Weight"],
    category: "Baggage Rules",
    categoryTone: "purple",
    language: "English",
    version: "v3",
    status: "active",
  },
  {
    title: "King Abdulaziz Airport Terminal Map",
    description: "Detailed terminal layout and navigation guide",
    tags: ["Terminal", "Map", "Navigation"],
    category: "Airport Guidelines",
    categoryTone: "blue",
    language: "English",
    version: "v1",
    status: "inactive",
  },
  {
    title: "قواعد الأمتعة المحظورة",
    description: "قائمة شاملة بالعناصر المحظورة في الأمتعة",
    tags: ["Prohibited", "Security", "Arabic"],
    category: "Prohibited Items",
    categoryTone: "red",
    language: "Arabic",
    version: "v2",
    status: "active",
  },
  {
    title: "Baggage Size Restrictions - International Flights",
    description: "Complete guide on international baggage size limits and weight restrictions",
    tags: ["International", "Size", "Weight"],
    category: "Client Specific Policies",
    categoryTone: "indigo",
    language: "Arabic",
    version: "v1",
    status: "inactive",
  },
  {
    title: "Baggage Size Restrictions - International Flights",
    description: "Complete guide on international baggage size limits and weight restrictions",
    tags: ["International", "Size", "Weight"],
    category: "Term and Services Description",
    categoryTone: "yellow",
    language: "Arabic",
    version: "v1",
    status: "active",
  },
  {
    title: "Baggage Size Restrictions - International Flights",
    description: "Complete guide on international baggage size limits and weight restrictions",
    tags: ["International", "Size", "Weight"],
    category: "Airlines Specific Policies",
    categoryTone: "orange",
    language: "Arabic",
    version: "v1",
    status: "active",
  },
  {
    title: "Baggage Size Restrictions - International Flights",
    description: "Complete guide on international baggage size limits and weight restrictions",
    tags: ["International", "Size", "Weight"],
    category: "Product How to Guide",
    categoryTone: "green",
    language: "English",
    version: "v1",
    status: "active",
  },
];

export type CancellationRefundStatus = "refunded" | "processing" | "none";

export interface CancellationRecord {
  id: string;
  bookingRef: string;
  bookingType: "Customer" | "Left Behind";
  customer: string;
  reasonCategory: string;
  reason: string;
  eligibility: "full" | "partial" | "none";
  refundAmount: number;
  refundDestination: "card" | "credit" | "none";
  paymentMethod: "card" | "credit";
  refundStatus: CancellationRefundStatus;
  admin: string;
  timestamp: string;
}

export const CANCELLATIONS: CancellationRecord[] = [
  {
    id: "CXL-10428",
    bookingRef: "58961",
    bookingType: "Customer",
    customer: "Aaliyah Khan",
    reasonCategory: "operational-failure",
    reason: "Operational issue / service failure (Fly+, airport, or airline)",
    eligibility: "full",
    refundAmount: 2184,
    refundDestination: "card",
    paymentMethod: "card",
    refundStatus: "refunded",
    admin: "Yousri Bouhamed",
    timestamp: "Jul 11, 2026 · 4:12 PM",
  },
  {
    id: "CXL-10427",
    bookingRef: "58840",
    bookingType: "Customer",
    customer: "Diego Morales",
    reasonCategory: "passenger-request",
    reason: "Passenger request (outside 24h window)",
    eligibility: "partial",
    refundAmount: 1067,
    refundDestination: "credit",
    paymentMethod: "credit",
    refundStatus: "processing",
    admin: "Christina Papadopoulos",
    timestamp: "Jul 10, 2026 · 11:38 AM",
  },
  {
    id: "CXL-10426",
    bookingRef: "LB-3391",
    bookingType: "Left Behind",
    customer: "Rami Bouhamed",
    reasonCategory: "within-24h",
    reason: "Cancelled within 24h of booking",
    eligibility: "full",
    refundAmount: 450,
    refundDestination: "card",
    paymentMethod: "card",
    refundStatus: "refunded",
    admin: "Ayax Bader",
    timestamp: "Jul 9, 2026 · 9:02 AM",
  },
  {
    id: "CXL-10425",
    bookingRef: "58712",
    bookingType: "Customer",
    customer: "Kenji Tanaka",
    reasonCategory: "policy-violation",
    reason: "Policy violation / fraudulent booking",
    eligibility: "none",
    refundAmount: 0,
    refundDestination: "none",
    paymentMethod: "card",
    refundStatus: "none",
    admin: "Yousri Bouhamed",
    timestamp: "Jul 8, 2026 · 6:47 PM",
  },
  {
    id: "CXL-10424",
    bookingRef: "LB-3382",
    bookingType: "Left Behind",
    customer: "Fatima Al-Sayed",
    reasonCategory: "last-minute",
    reason: "Last-minute cancellation (less than 3 days to departure)",
    eligibility: "none",
    refundAmount: 0,
    refundDestination: "none",
    paymentMethod: "credit",
    refundStatus: "none",
    admin: "Wafa Idrissi",
    timestamp: "Jul 7, 2026 · 2:15 PM",
  },
];

export type FailedDeliveryStatus = "failed-attempt" | "ready-for-pickup";

export type ContactChannel = "Call" | "WhatsApp" | "SMS";

export interface ContactAttempt {
  id: number;
  channel: ContactChannel;
  outcome: string;
  timestamp: string;
  note: string;
  attachment?: string;
}

export type TimelineCategory = "dispatch" | "driver" | "location" | "contact" | "system";

export interface FailedDeliveryTimelineEntry {
  id: number;
  timestamp: string;
  actor: string;
  title: string;
  category: TimelineCategory;
}

export interface ReturnedBag {
  barcode: string;
  description: string;
  photos: number;
}

export interface BaggageReturn {
  status: "In transit to airport" | "Returned to airport" | "Ready for collection" | "Collected";
  returnedAt: string;
  storageLocation: string;
  custodyFrom: string;
  custodyTo: string;
  handoverAt: string;
  bags: ReturnedBag[];
  collectionReference: string;
  collectionWindow: string;
  collectionDesk: string;
  readyForCollection: boolean;
}

export interface FailedDelivery {
  id: string;
  bookingId: string;
  tracking: string;
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  status: FailedDeliveryStatus;
  attemptsMade: number;
  attemptsAllowed: number;
  pendingAction: string;
  airport: string;
  address: string;
  timeline: FailedDeliveryTimelineEntry[];
  contactAttempts: ContactAttempt[];
  baggageReturn: BaggageReturn;
}

export const DRIVER_WAIT_TIMER_DEFAULT = 15;

export const FAILED_DELIVERIES: FailedDelivery[] = [
  {
    id: "BK-2026-00481",
    bookingId: "BK-2026-00481",
    tracking: "TRK-998213",
    passengerName: "Sarah Al-Mutairi",
    passengerPhone: "+966 55 123 4567",
    passengerEmail: "sarah.m@example.com",
    driverId: "DR-204",
    driverName: "Khalid Ibrahim",
    driverPhone: "+966 55 123 4567",
    status: "failed-attempt",
    attemptsMade: 2,
    attemptsAllowed: 2,
    pendingAction: "Awaiting passenger confirmation",
    airport: "King Abdulaziz International Airport - Terminal 1",
    address: "King Faisal Rd, Building 12, Apt 4B, Jeddah",
    timeline: [
      { id: 1, timestamp: "2026-05-20 08:40", actor: "Dispatch", title: "Driver assigned", category: "dispatch" },
      { id: 2, timestamp: "2026-05-20 09:12", actor: "Khalid Ibrahim", title: "Driver arrived at location", category: "driver" },
      { id: 3, timestamp: "2026-05-20 09:14", actor: "Khalid Ibrahim", title: "First delivery attempt", category: "location" },
      { id: 4, timestamp: "2026-05-20 09:14", actor: "Khalid Ibrahim", title: "Contact attempt 1 (Call)", category: "contact" },
      { id: 5, timestamp: "2026-05-20 09:14", actor: "System", title: "Waiting period (15 min)", category: "system" },
      { id: 6, timestamp: "2026-05-20 09:32", actor: "Khalid Ibrahim", title: "Contact attempt 2 (WhatsApp)", category: "contact" },
      { id: 7, timestamp: "2026-05-20 09:35", actor: "System", title: "Delivery marked as failed", category: "system" },
    ],
    contactAttempts: [
      {
        id: 1,
        channel: "Call",
        outcome: "Passenger unreachable",
        timestamp: "2026-05-20 09:14",
        note: "No answer after 3 rings.",
        attachment: "screenshot.png",
      },
      {
        id: 2,
        channel: "WhatsApp",
        outcome: "Passenger unreachable",
        timestamp: "2026-05-20 09:32",
        note: "Message delivered, no reply.",
        attachment: "screenshot.png",
      },
    ],
    baggageReturn: {
      status: "In transit to airport",
      returnedAt: "2026-05-20 10:05",
      storageLocation: "Left Behind Desk - Terminal 1, Shelf B12",
      custodyFrom: "Khalid Ibrahim (DR-204)",
      custodyTo: "Awaiting desk handover",
      handoverAt: "Pending",
      bags: [
        { barcode: "BAG-1102957392", description: "Large navy suitcase", photos: 3 },
      ],
      collectionReference: "COL-00481",
      collectionWindow: "Awaiting passenger confirmation",
      collectionDesk: "Left Behind Desk - Terminal 1",
      readyForCollection: false,
    },
  },
  {
    id: "BK-2026-00479",
    bookingId: "BK-2026-00479",
    tracking: "TRK-998207",
    passengerName: "Omar Hassan",
    passengerPhone: "+966 50 887 2231",
    passengerEmail: "omar.hassan@example.com",
    driverId: "DR-188",
    driverName: "Yasmin Saleh",
    driverPhone: "+966 50 441 8890",
    status: "ready-for-pickup",
    attemptsMade: 2,
    attemptsAllowed: 2,
    pendingAction: "Self-collection requested",
    airport: "King Abdulaziz International Airport - Terminal 1",
    address: "Al Rawdah District, Villa 27, Jeddah",
    timeline: [
      { id: 1, timestamp: "2026-05-19 14:10", actor: "Dispatch", title: "Driver assigned", category: "dispatch" },
      { id: 2, timestamp: "2026-05-19 15:02", actor: "Yasmin Saleh", title: "Driver arrived at location", category: "driver" },
      { id: 3, timestamp: "2026-05-19 15:04", actor: "Yasmin Saleh", title: "First delivery attempt", category: "location" },
      { id: 4, timestamp: "2026-05-19 15:04", actor: "Yasmin Saleh", title: "Contact attempt 1 (Call)", category: "contact" },
      { id: 5, timestamp: "2026-05-19 15:04", actor: "System", title: "Waiting period (15 min)", category: "system" },
      { id: 6, timestamp: "2026-05-19 15:21", actor: "Yasmin Saleh", title: "Contact attempt 2 (SMS)", category: "contact" },
      { id: 7, timestamp: "2026-05-19 16:40", actor: "Omar Hassan", title: "Self-collection requested", category: "system" },
    ],
    contactAttempts: [
      {
        id: 1,
        channel: "Call",
        outcome: "Passenger unreachable",
        timestamp: "2026-05-19 15:04",
        note: "Line busy, call not connected.",
        attachment: "screenshot.png",
      },
      {
        id: 2,
        channel: "SMS",
        outcome: "No reply received",
        timestamp: "2026-05-19 15:21",
        note: "Delivery notice sent, no response within the waiting period.",
      },
    ],
    baggageReturn: {
      status: "Ready for collection",
      returnedAt: "2026-05-19 17:35",
      storageLocation: "Left Behind Desk - Terminal 1, Shelf A04",
      custodyFrom: "Yasmin Saleh (DR-188)",
      custodyTo: "Hala Tounsi (Desk Agent)",
      handoverAt: "2026-05-19 17:48",
      bags: [
        { barcode: "BAG-1102957410", description: "Medium black trolley", photos: 2 },
        { barcode: "BAG-1102957411", description: "Cabin backpack", photos: 1 },
      ],
      collectionReference: "COL-00479",
      collectionWindow: "20 May 2026, 08:00-20:00",
      collectionDesk: "Left Behind Desk - Terminal 1",
      readyForCollection: true,
    },
  },
  {
    id: "BK-2026-00472",
    bookingId: "BK-2026-00472",
    tracking: "TRK-998188",
    passengerName: "Laila Nasser",
    passengerPhone: "+966 53 220 7745",
    passengerEmail: "laila.nasser@example.com",
    driverId: "DR-211",
    driverName: "Faisal Otaibi",
    driverPhone: "+966 55 902 1177",
    status: "failed-attempt",
    attemptsMade: 2,
    attemptsAllowed: 2,
    pendingAction: "Awaiting passenger confirmation",
    airport: "King Khalid International Airport - Terminal 2",
    address: "Olaya St, Tower 3, Floor 9, Riyadh",
    timeline: [
      { id: 1, timestamp: "2026-05-18 11:20", actor: "Dispatch", title: "Driver assigned", category: "dispatch" },
      { id: 2, timestamp: "2026-05-18 12:44", actor: "Faisal Otaibi", title: "Driver arrived at location", category: "driver" },
      { id: 3, timestamp: "2026-05-18 12:46", actor: "Faisal Otaibi", title: "First delivery attempt", category: "location" },
      { id: 4, timestamp: "2026-05-18 12:46", actor: "Faisal Otaibi", title: "Contact attempt 1 (Call)", category: "contact" },
      { id: 5, timestamp: "2026-05-18 12:46", actor: "System", title: "Waiting period (15 min)", category: "system" },
      { id: 6, timestamp: "2026-05-18 13:03", actor: "Faisal Otaibi", title: "Contact attempt 2 (Call)", category: "contact" },
      { id: 7, timestamp: "2026-05-18 13:06", actor: "System", title: "Delivery marked as failed", category: "system" },
    ],
    contactAttempts: [
      {
        id: 1,
        channel: "Call",
        outcome: "Passenger unreachable",
        timestamp: "2026-05-18 12:46",
        note: "Voicemail after 4 rings.",
        attachment: "screenshot.png",
      },
      {
        id: 2,
        channel: "Call",
        outcome: "Passenger unreachable",
        timestamp: "2026-05-18 13:03",
        note: "Number switched off.",
      },
    ],
    baggageReturn: {
      status: "Returned to airport",
      returnedAt: "2026-05-18 15:12",
      storageLocation: "Left Behind Desk - Terminal 2, Shelf C07",
      custodyFrom: "Faisal Otaibi (DR-211)",
      custodyTo: "Nourah Zahrani (Desk Agent)",
      handoverAt: "2026-05-18 15:26",
      bags: [
        { barcode: "BAG-1102957455", description: "Hard-shell silver case", photos: 4 },
      ],
      collectionReference: "COL-00472",
      collectionWindow: "Awaiting passenger confirmation",
      collectionDesk: "Left Behind Desk - Terminal 2",
      readyForCollection: false,
    },
  },
  {
    id: "BK-2026-00468",
    bookingId: "BK-2026-00468",
    tracking: "TRK-998164",
    passengerName: "Yusuf Rahman",
    passengerPhone: "+966 56 118 3340",
    passengerEmail: "yusuf.rahman@example.com",
    driverId: "DR-197",
    driverName: "Maha Qahtani",
    driverPhone: "+966 54 771 6620",
    status: "ready-for-pickup",
    attemptsMade: 2,
    attemptsAllowed: 2,
    pendingAction: "Self-collection requested",
    airport: "King Abdulaziz International Airport - Terminal 1",
    address: "Corniche Rd, Residence 8, Apt 22, Jeddah",
    timeline: [
      { id: 1, timestamp: "2026-05-17 09:05", actor: "Dispatch", title: "Driver assigned", category: "dispatch" },
      { id: 2, timestamp: "2026-05-17 10:18", actor: "Maha Qahtani", title: "Driver arrived at location", category: "driver" },
      { id: 3, timestamp: "2026-05-17 10:20", actor: "Maha Qahtani", title: "First delivery attempt", category: "location" },
      { id: 4, timestamp: "2026-05-17 10:20", actor: "Maha Qahtani", title: "Contact attempt 1 (WhatsApp)", category: "contact" },
      { id: 5, timestamp: "2026-05-17 10:20", actor: "System", title: "Waiting period (15 min)", category: "system" },
      { id: 6, timestamp: "2026-05-17 10:38", actor: "Maha Qahtani", title: "Contact attempt 2 (Call)", category: "contact" },
      { id: 7, timestamp: "2026-05-17 12:02", actor: "Yusuf Rahman", title: "Self-collection requested", category: "system" },
    ],
    contactAttempts: [
      {
        id: 1,
        channel: "WhatsApp",
        outcome: "No reply received",
        timestamp: "2026-05-17 10:20",
        note: "Message delivered, not read.",
        attachment: "screenshot.png",
      },
      {
        id: 2,
        channel: "Call",
        outcome: "Passenger unreachable",
        timestamp: "2026-05-17 10:38",
        note: "No answer after 5 rings.",
      },
    ],
    baggageReturn: {
      status: "Ready for collection",
      returnedAt: "2026-05-17 13:40",
      storageLocation: "Left Behind Desk - Terminal 1, Shelf A11",
      custodyFrom: "Maha Qahtani (DR-197)",
      custodyTo: "Hala Tounsi (Desk Agent)",
      handoverAt: "2026-05-17 13:55",
      bags: [
        { barcode: "BAG-1102957488", description: "Soft-shell duffel bag", photos: 2 },
      ],
      collectionReference: "COL-00468",
      collectionWindow: "18 May 2026, 08:00-20:00",
      collectionDesk: "Left Behind Desk - Terminal 1",
      readyForCollection: true,
    },
  },
  {
    id: "BK-2026-00461",
    bookingId: "BK-2026-00461",
    tracking: "TRK-998140",
    passengerName: "Noor Abdullah",
    passengerPhone: "+966 59 336 9014",
    passengerEmail: "noor.abdullah@example.com",
    driverId: "DR-176",
    driverName: "Tariq Shammari",
    driverPhone: "+966 50 662 4471",
    status: "failed-attempt",
    attemptsMade: 2,
    attemptsAllowed: 2,
    pendingAction: "Awaiting passenger confirmation",
    airport: "King Khalid International Airport - Terminal 2",
    address: "Al Malqa District, Villa 5, Riyadh",
    timeline: [
      { id: 1, timestamp: "2026-05-16 16:30", actor: "Dispatch", title: "Driver assigned", category: "dispatch" },
      { id: 2, timestamp: "2026-05-16 17:41", actor: "Tariq Shammari", title: "Driver arrived at location", category: "driver" },
      { id: 3, timestamp: "2026-05-16 17:43", actor: "Tariq Shammari", title: "First delivery attempt", category: "location" },
      { id: 4, timestamp: "2026-05-16 17:43", actor: "Tariq Shammari", title: "Contact attempt 1 (Call)", category: "contact" },
      { id: 5, timestamp: "2026-05-16 17:43", actor: "System", title: "Waiting period (15 min)", category: "system" },
      { id: 6, timestamp: "2026-05-16 18:01", actor: "Tariq Shammari", title: "Contact attempt 2 (WhatsApp)", category: "contact" },
      { id: 7, timestamp: "2026-05-16 18:04", actor: "System", title: "Delivery marked as failed", category: "system" },
    ],
    contactAttempts: [
      {
        id: 1,
        channel: "Call",
        outcome: "Passenger unreachable",
        timestamp: "2026-05-16 17:43",
        note: "Call rejected by recipient.",
        attachment: "screenshot.png",
      },
      {
        id: 2,
        channel: "WhatsApp",
        outcome: "No reply received",
        timestamp: "2026-05-16 18:01",
        note: "Message delivered, no reply within the waiting period.",
        attachment: "screenshot.png",
      },
    ],
    baggageReturn: {
      status: "Returned to airport",
      returnedAt: "2026-05-16 20:15",
      storageLocation: "Left Behind Desk - Terminal 2, Shelf C02",
      custodyFrom: "Tariq Shammari (DR-176)",
      custodyTo: "Nourah Zahrani (Desk Agent)",
      handoverAt: "2026-05-16 20:31",
      bags: [
        { barcode: "BAG-1102957501", description: "Large grey suitcase", photos: 3 },
        { barcode: "BAG-1102957502", description: "Golf travel bag", photos: 2 },
      ],
      collectionReference: "COL-00461",
      collectionWindow: "Awaiting passenger confirmation",
      collectionDesk: "Left Behind Desk - Terminal 2",
      readyForCollection: false,
    },
  },
  {
    id: "BK-2026-00455",
    bookingId: "BK-2026-00455",
    tracking: "TRK-998119",
    passengerName: "Hana Farouk",
    passengerPhone: "+966 57 445 2210",
    passengerEmail: "hana.farouk@example.com",
    driverId: "DR-165",
    driverName: "Bandar Harbi",
    driverPhone: "+966 53 889 3312",
    status: "ready-for-pickup",
    attemptsMade: 2,
    attemptsAllowed: 2,
    pendingAction: "Self-collection requested",
    airport: "King Abdulaziz International Airport - Terminal 1",
    address: "Al Hamra District, Building 41, Apt 7, Jeddah",
    timeline: [
      { id: 1, timestamp: "2026-05-15 07:50", actor: "Dispatch", title: "Driver assigned", category: "dispatch" },
      { id: 2, timestamp: "2026-05-15 08:58", actor: "Bandar Harbi", title: "Driver arrived at location", category: "driver" },
      { id: 3, timestamp: "2026-05-15 09:00", actor: "Bandar Harbi", title: "First delivery attempt", category: "location" },
      { id: 4, timestamp: "2026-05-15 09:00", actor: "Bandar Harbi", title: "Contact attempt 1 (Call)", category: "contact" },
      { id: 5, timestamp: "2026-05-15 09:00", actor: "System", title: "Waiting period (15 min)", category: "system" },
      { id: 6, timestamp: "2026-05-15 09:18", actor: "Bandar Harbi", title: "Contact attempt 2 (SMS)", category: "contact" },
      { id: 7, timestamp: "2026-05-15 11:26", actor: "Hana Farouk", title: "Self-collection requested", category: "system" },
    ],
    contactAttempts: [
      {
        id: 1,
        channel: "Call",
        outcome: "Passenger unreachable",
        timestamp: "2026-05-15 09:00",
        note: "No answer after 3 rings.",
        attachment: "screenshot.png",
      },
      {
        id: 2,
        channel: "SMS",
        outcome: "No reply received",
        timestamp: "2026-05-15 09:18",
        note: "Delivery notice sent, no response.",
      },
    ],
    baggageReturn: {
      status: "Collected",
      returnedAt: "2026-05-15 12:40",
      storageLocation: "Left Behind Desk - Terminal 1, Shelf A02",
      custodyFrom: "Bandar Harbi (DR-165)",
      custodyTo: "Hala Tounsi (Desk Agent)",
      handoverAt: "2026-05-15 12:55",
      bags: [
        { barcode: "BAG-1102957533", description: "Cabin spinner case", photos: 2 },
      ],
      collectionReference: "COL-00455",
      collectionWindow: "16 May 2026, 08:00-20:00",
      collectionDesk: "Left Behind Desk - Terminal 1",
      readyForCollection: true,
    },
  },
];

/* -------------------------------------------------------------------------- */
/*  Booking link — the customer-facing page an agency shares so passengers     */
/*  can add their own bags before travel.                                      */
/* -------------------------------------------------------------------------- */

export interface BookingLinkBag {
  id: string;
  barcode: string;
  photoUrl: string;
  note: string;
}

export interface BookingLinkPassenger {
  id: string;
  name: string;
  passport: string;
  pnr: string;
  hotel: string;
  room: string;
  /** Optional details captured when a customer adds a passenger themselves. */
  gender?: string;
  area?: string;
  bags: BookingLinkBag[];
}

export interface BookingLinkTimelineStep {
  label: string;
  timestamp: string;
  state: "done" | "current" | "upcoming";
}

/**
 * A passenger the agency registered up-front. Group links ship with a manifest,
 * so the customer picks a name instead of re-typing details the agency already has.
 */
export interface BookingLinkManifestEntry {
  id: string;
  name: string;
  passport: string;
  pnr: string;
  hotel: string;
  room: string;
}

export interface BookingLink {
  id: string;
  reference: string;
  /** Individual links are typed in from scratch; Group links resolve against the manifest. */
  bookingMode: "Individual" | "Group";
  agency: string;
  groupName: string;
  representative: string;
  phoneMask: string;
  emailMask: string;
  pnr: string;
  arrivalFlight: string;
  departureAddress: string;
  service: BookingService;
  status: string;
  estDelivery: string;
  /** How many bags the agency expects in total — the target the customer works toward. */
  expectedBags: number;
  paymentDue: number;
  paymentPaid: boolean;
  passengers: BookingLinkPassenger[];
  /** Empty for Individual bookings — there is nothing to pick from. */
  manifest: BookingLinkManifestEntry[];
  timeline: BookingLinkTimelineStep[];
}

export const BOOKING_LINKS: BookingLink[] = [
  {
    id: "95808",
    reference: "#95808",
    bookingMode: "Group",
    agency: "Eagles Travel",
    groupName: "Smith Family",
    representative: "John Smith",
    phoneMask: "•••• 323",
    emailMask: "wa•••@gmail.com",
    pnr: "AY2971",
    arrivalFlight: "AA123 · 15 Aug 2026",
    departureAddress: "Grand Hotel, 123 Main St",
    service: "D2D",
    status: "Delivering to customer",
    estDelivery: "12 Mar 2026, 11:00 AM",
    expectedBags: 8,
    paymentDue: 480,
    paymentPaid: false,
    passengers: [
      {
        id: "p1",
        name: "John Smith",
        passport: "192278507",
        pnr: "24P133",
        hotel: "Grand Hotel",
        room: "911",
        bags: [
          { id: "BAG-001", barcode: "24P133A", photoUrl: "/bag-photo-navy.jpg", note: "" },
          { id: "BAG-002", barcode: "24P133B", photoUrl: "/bag-photo-black.jpg", note: "Fragile — glassware inside" },
        ],
      },
      {
        id: "p2",
        name: "Sarah Smith",
        passport: "192278508",
        pnr: "24P134",
        hotel: "Grand Hotel",
        room: "911",
        bags: [{ id: "BAG-003", barcode: "24P134A", photoUrl: "/bag-photo-red.jpg", note: "" }],
      },
      { id: "p3", name: "Michael Johnson", passport: "", pnr: "24P135", hotel: "Grand Hotel", room: "512", bags: [] },
      {
        id: "p4",
        name: "Emily Davis",
        passport: "192278510",
        pnr: "24P136",
        hotel: "Grand Hotel",
        room: "618",
        bags: [
          { id: "BAG-004", barcode: "24P136A", photoUrl: "/bag-photo-black.jpg", note: "" },
          { id: "BAG-005", barcode: "24P136B", photoUrl: "/bag-photo-navy.jpg", note: "" },
        ],
      },
      { id: "p5", name: "Robert Taylor", passport: "", pnr: "24P137", hotel: "Beach Resort", room: "305", bags: [] },
    ],
    manifest: [
      { id: "m1", name: "John Smith", passport: "192278507", pnr: "24P133", hotel: "Grand Hotel", room: "911" },
      { id: "m2", name: "Sarah Smith", passport: "192278508", pnr: "24P134", hotel: "Grand Hotel", room: "911" },
      { id: "m3", name: "Michael Johnson", passport: "192278509", pnr: "24P135", hotel: "Grand Hotel", room: "512" },
      { id: "m4", name: "Emily Davis", passport: "192278510", pnr: "24P136", hotel: "Grand Hotel", room: "618" },
      { id: "m5", name: "Robert Taylor", passport: "192278511", pnr: "24P137", hotel: "Beach Resort", room: "305" },
      { id: "m6", name: "Laura Bennett", passport: "192278512", pnr: "24P138", hotel: "Grand Hotel", room: "740" },
    ],
    timeline: [
      { label: "Booking confirmed", timestamp: "22 Feb 2026, 9:01 AM", state: "done" },
      { label: "Bags collected from hotel", timestamp: "23 Feb 2026, 2:30 PM", state: "done" },
      { label: "Checked in at airport", timestamp: "23 Feb 2026, 4:15 PM", state: "done" },
      { label: "Out for delivery", timestamp: "Expected 12 Mar 2026, 11:00 AM", state: "current" },
      { label: "Delivered", timestamp: "Pending", state: "upcoming" },
    ],
  },
  {
    id: "95814",
    reference: "#95814",
    bookingMode: "Individual",
    agency: "Horizon Travels",
    groupName: "Omar Hassan",
    representative: "Omar Hassan",
    phoneMask: "•••• 193",
    emailMask: "om•••@gmail.com",
    pnr: "YG2111",
    arrivalFlight: "AH3131 · 29 Aug 2026",
    departureAddress: "Al Faisaliah Hotel, Olaya Street, Riyadh",
    service: "D2A",
    status: "Awaiting bag details",
    estDelivery: "29 Aug 2026, 08:00 AM",
    expectedBags: 2,
    paymentDue: 150,
    paymentPaid: true,
    passengers: [
      { id: "p1", name: "Omar Hassan", passport: "", pnr: "YG2111", hotel: "Al Faisaliah Hotel", room: "", bags: [] },
    ],
    manifest: [],
    timeline: [
      { label: "Booking confirmed", timestamp: "24 Aug 2026, 6:40 PM", state: "done" },
      { label: "Bag details submitted", timestamp: "Pending", state: "current" },
      { label: "Bags collected from address", timestamp: "Pending", state: "upcoming" },
      { label: "Checked in at airport", timestamp: "Pending", state: "upcoming" },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Baggage quantity adjustments                                               */
/* -------------------------------------------------------------------------- */

export type BaggageAdjustmentActor = "Customer" | "Driver" | "Admin";

export type BaggageAdjustmentKind =
  | "booked"
  | "customer-added"
  | "customer-removed"
  | "driver-extra"
  | "not-handed-over"
  | "admin-removed";

export type BaggageExtraPaymentState = "Paid" | "Cancelled" | "Not required";

export type PassengerOtpState = "Verified" | "Not required";

/**
 * One line of the baggage ledger. The original booked quantity is never
 * overwritten — it is the `booked` entry, and every later change is a signed
 * delta on top of it.
 */
export interface BaggageAdjustment {
  id: string;
  kind: BaggageAdjustmentKind;
  label: string;
  /** Signed change. Zero for the original booked entry. */
  delta: number;
  adjustedBy: BaggageAdjustmentActor;
  actorName: string;
  reason?: string;
  extraPayment?: BaggageExtraPaymentState;
  passengerOtp?: PassengerOtpState;
  timestamp: string;
}

export const BAGGAGE_ADJUSTMENTS: BaggageAdjustment[] = [
  {
    id: "adj-1",
    kind: "booked",
    label: "Originally booked",
    delta: 0,
    adjustedBy: "Customer",
    actorName: "Alex Thompson",
    timestamp: "Aug 26, 2026 · 09:15 AM",
  },
  {
    id: "adj-2",
    kind: "customer-added",
    label: "Customer adjustment",
    delta: 1,
    adjustedBy: "Customer",
    actorName: "Alex Thompson",
    extraPayment: "Paid",
    passengerOtp: "Not required",
    timestamp: "Aug 27, 2026 · 06:42 PM",
  },
  {
    id: "adj-3",
    kind: "driver-extra",
    label: "Driver extra bags",
    delta: 2,
    adjustedBy: "Driver",
    actorName: "Omar Fahad",
    extraPayment: "Paid",
    passengerOtp: "Not required",
    timestamp: "Aug 28, 2026 · 08:04 AM",
  },
  {
    id: "adj-4",
    kind: "not-handed-over",
    label: "Not handed over",
    delta: -1,
    adjustedBy: "Driver",
    actorName: "Omar Fahad",
    reason: "Bag not ready at pickup",
    passengerOtp: "Verified",
    timestamp: "Aug 28, 2026 · 08:19 AM",
  },
];

/** Original booked quantity for the seeded ledger above — never recomputed from deltas. */
export const BAGGAGE_ORIGINALLY_BOOKED = 3;
