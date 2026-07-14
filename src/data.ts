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

export interface TravelAgency {
  agency: string;
  branch: string;
  country: string;
  city: string;
  status: TravelAgencyStatus;
  contact: string;
}

export const TRAVEL_AGENCIES: TravelAgency[] = [
  { agency: "Horizon Travels", branch: "Sunrise District", country: "United States", city: "Riyadh", status: "active", contact: "David Chen" },
  { agency: "Global Getaways Inc.", branch: "London Central", country: "United Kingdom", city: "Jeddah", status: "active", contact: "Fatima Al-Fassi" },
  { agency: "Venture Expeditions", branch: "Evergreen Park", country: "Canada", city: "Dammam/Khobar", status: "inactive", contact: "John Smith" },
  { agency: "SoloSphere Journeys", branch: "Metropolis Tower", country: "Australia", city: "Mecca", status: "active", contact: "Isabella Rossi" },
  { agency: "Apex Adventures", branch: "Summit Peak", country: "Germany", city: "Medina", status: "active", contact: "Kenji Tanaka" },
  { agency: "Pioneer Pathfinders", branch: "Discovery Way", country: "France", city: "Taif", status: "active", contact: "Aisha Khan" },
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

export interface AgencyBooking {
  bookingType: "Individual" | "Group";
  name: string;
  serviceType: "Arrival" | "Departure" | "Both";
  flights: string;
  status: AgencyBookingStatus;
  bags: number;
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

export interface LeftBehindRequest {
  tracerId: string;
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
}

export interface HelpPolicy {
  title: string;
  status: "Published";
  version: string;
  description: string;
  effective: string;
  created: string;
  lastModified: string;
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
    bags: 2,
    status: "completed",
    organization: "Saudi Airlines",
    service: "Arrival",
    pickup: "King Abdulaziz Intern ...",
    dropoff: "King Abdulaziz ...",
  },
  {
    id: "58961",
    time: "10:12 AM",
    date: "22 Jul 24",
    customer: "Zackary Webb",
    phone: "+441632753864",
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
    bookingType: "Individual",
    name: "Alex Thompson",
    serviceType: "Arrival",
    flights: "FP 4582",
    status: "active",
    bags: 3,
  },
  {
    bookingType: "Group",
    name: "Mia Williams",
    serviceType: "Arrival",
    flights: "FP 9811",
    status: "active",
    bags: 2,
  },
  {
    bookingType: "Group",
    name: "Ethan Martinez",
    serviceType: "Both",
    flights: "FP 3321/FP 3321",
    status: "inactive",
    bags: 10,
  },
  {
    bookingType: "Individual",
    name: "Chloe Garcia",
    serviceType: "Departure",
    flights: "FP 1047",
    status: "active",
    bags: 12,
  },
  {
    bookingType: "Individual",
    name: "James Rodriguez",
    serviceType: "Departure",
    flights: "FP 7860",
    status: "active",
    bags: 5,
  },
  {
    bookingType: "Individual",
    name: "Zoe Lewis",
    serviceType: "Departure",
    flights: "FP 5529",
    status: "active",
    bags: 45,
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
  },
  {
    title: "Privacy Policy",
    status: "Published",
    version: "v2",
    description: "How we collect, use, and protect customer data.",
    effective: "2026-02-01",
    created: "2025-06-01",
    lastModified: "2026-02-01",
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
  },
  {
    title: "Phone number",
    value: "+1 (800) 555-0142",
    tag: "Phone",
    type: "phone",
  },
  {
    title: "Claims email",
    value: "claims@flyplus.com",
    tag: "Claims Email",
    type: "email",
  },
  {
    title: "Help website",
    value: "https://help.flyplus.com",
    tag: "Website / Link",
    type: "website",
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
