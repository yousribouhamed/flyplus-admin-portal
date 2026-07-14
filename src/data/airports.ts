export interface AirportRecord {
  name: string;
  contact: string;
  city: string;
  buffer: string;
  employees: number;
  status: "active" | "inactive";
}

export const AIRPORTS: AirportRecord[] = [
  { name: "King Abdulaziz International Airport", contact: "+966 12 224 5000", city: "Jeddah", buffer: "45 min", employees: 124, status: "active" },
  { name: "King Khalid International Airport", contact: "+966 11 221 1000", city: "Riyadh", buffer: "30 min", employees: 98, status: "active" },
  { name: "King Fahd International Airport", contact: "+966 13 883 1000", city: "Dammam", buffer: "45 min", employees: 76, status: "inactive" },
  { name: "Prince Mohammad Bin Abdulaziz Airport", contact: "+966 14 842 1000", city: "Madinah", buffer: "30 min", employees: 54, status: "active" },
  { name: "Taif International Airport", contact: "+966 12 726 3333", city: "Taif", buffer: "20 min", employees: 32, status: "active" },
  { name: "Abha International Airport", contact: "+966 17 224 2011", city: "Abha", buffer: "30 min", employees: 41, status: "active" },
];
