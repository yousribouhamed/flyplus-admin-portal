import { AIRPORTS, type AirportRecord } from "@/data/airports";

const STORAGE_KEY = "flyplus-airports";

export function readAirports(): AirportRecord[] {
  if (typeof window === "undefined") return AIRPORTS;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : AIRPORTS;
  } catch {
    return AIRPORTS;
  }
}

export function writeAirports(airports: AirportRecord[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(airports));
}

export function deleteAirport(name: string) {
  writeAirports(readAirports().filter((airport) => airport.name !== name));
}
