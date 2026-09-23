import { INCIDENTS, type Incident } from "@/data";

const STORAGE_KEY = "flyplus-incidents";

export function readIncidents(): Incident[] {
  if (typeof window === "undefined") return INCIDENTS;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : INCIDENTS;
  } catch {
    return INCIDENTS;
  }
}

export function writeIncidents(incidents: Incident[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
}

/** The detail route is indexed, so deletion is by position, not by id. */
export function deleteIncidentAt(index: number) {
  writeIncidents(readIncidents().filter((_, position) => position !== index));
}
