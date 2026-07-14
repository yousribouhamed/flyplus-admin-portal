import { CANCELLATIONS, type CancellationRecord } from "@/data";

const STORAGE_KEY = "flyplus-cancellations";

export function readCancellations(): CancellationRecord[] {
  if (typeof window === "undefined") return CANCELLATIONS;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return CANCELLATIONS;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : CANCELLATIONS;
  } catch {
    return CANCELLATIONS;
  }
}

/** Prepend a new cancellation so the newest appears at the top of history. */
export function appendCancellation(record: CancellationRecord) {
  if (typeof window === "undefined") return;
  const next = [record, ...readCancellations()];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
