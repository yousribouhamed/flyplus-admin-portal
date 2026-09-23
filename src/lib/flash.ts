/**
 * One-shot confirmation that survives a redirect.
 *
 * The CRUD contract is "do the thing, land somewhere useful, say what happened".
 * The message therefore has to outlive the navigation, so it's parked in
 * sessionStorage and consumed once by the destination page.
 *
 * Success only. Failures use the surfaces in `failure-surfaces.tsx`, which stay
 * on screen until they're dealt with instead of disappearing.
 */

const KEY = "flyplus.flash";

export interface Flash {
  message: string;
  tone?: "success" | "info";
}

export function setFlash(message: string, tone: Flash["tone"] = "success") {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(KEY, JSON.stringify({ message, tone }));
}

/** Reads and clears — a flash is shown exactly once. */
export function takeFlash(): Flash | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(KEY);
  if (!raw) return null;
  window.sessionStorage.removeItem(KEY);
  try {
    return JSON.parse(raw) as Flash;
  } catch {
    return null;
  }
}
