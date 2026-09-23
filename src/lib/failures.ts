/**
 * Turning an unknown thrown thing into something an operations user can act on.
 *
 * Two rules the portal already follows and this keeps:
 *  - No HTTP status codes or stack traces in user-facing copy.
 *  - Every failure carries a reference the user can quote to support, so
 *    "it broke" becomes a traceable report.
 */

export type FailureKind =
  | "offline"
  | "timeout"
  | "server"
  | "permission"
  | "session"
  | "conflict"
  | "notFound"
  | "unknown";

export interface Failure {
  kind: FailureKind;
  /** Short, human. Never "Error 500". */
  title: string;
  /** What it means for them, and what happens next. */
  message: string;
  /** Whether trying again could plausibly work. */
  retryable: boolean;
  /** True when the user cannot safely continue — the only case that blocks. */
  blocking: boolean;
  reference: string;
  /** Kept for support/logging, never rendered as the headline. */
  detail?: string;
}

const COPY: Record<FailureKind, Pick<Failure, "title" | "message" | "retryable" | "blocking">> = {
  offline: {
    title: "You're offline",
    message: "We can't reach Fly+ right now. Your work is kept and we'll retry automatically.",
    retryable: true,
    blocking: false,
  },
  timeout: {
    title: "This is taking longer than usual",
    message: "The request didn't come back in time. Nothing was changed — you can try again.",
    retryable: true,
    blocking: false,
  },
  server: {
    title: "Something went wrong on our side",
    message: "This isn't your fault and nothing was saved. Trying again usually works.",
    retryable: true,
    blocking: false,
  },
  permission: {
    title: "You don't have permission",
    message: "Your access to this action has changed. Ask an administrator if you need it.",
    retryable: false,
    blocking: false,
  },
  session: {
    title: "You've been signed out",
    message: "Your session expired for security. Sign in again to pick up where you left off.",
    retryable: false,
    blocking: true,
  },
  conflict: {
    title: "Someone else changed this first",
    message: "This booking was updated while you were working. Reload to see the latest before saving.",
    retryable: false,
    blocking: true,
  },
  notFound: {
    title: "This isn't here anymore",
    message: "It may have been deleted or moved. Go back to the list to continue.",
    retryable: false,
    blocking: false,
  },
  unknown: {
    title: "Something went wrong",
    message: "We couldn't complete that. Nothing was saved — try again, and tell support if it keeps happening.",
    retryable: true,
    blocking: false,
  },
};

/**
 * FLY-7K2P — short enough to read down a phone line.
 *
 * Random, so it must never run during render: call `toFailure` from a catch
 * block or an effect, never inline in JSX, or server and client will disagree
 * and React will throw a hydration error.
 */
export function makeReference(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no I/L/O/0/1
  let out = "";
  for (let i = 0; i < 4; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
  return `FLY-${out}`;
}

/** Maps a transport-level error onto a kind. Status codes stop here. */
export function kindFromStatus(status: number): FailureKind {
  if (status === 401) return "session";
  if (status === 403) return "permission";
  if (status === 404) return "notFound";
  if (status === 409) return "conflict";
  if (status === 408 || status === 504) return "timeout";
  if (status >= 500) return "server";
  return "unknown";
}

export function toFailure(error: unknown, kindOverride?: FailureKind): Failure {
  let kind: FailureKind = kindOverride ?? "unknown";

  if (!kindOverride) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) kind = "offline";
    else if (error && typeof error === "object" && "status" in error) {
      kind = kindFromStatus(Number((error as { status: unknown }).status));
    } else if (error instanceof Error && /abort|timeout/i.test(error.message)) {
      kind = "timeout";
    } else if (error instanceof TypeError) {
      // fetch() rejects with TypeError when the network itself fails
      kind = "offline";
    }
  }

  return {
    kind,
    ...COPY[kind],
    reference: makeReference(),
    detail: error instanceof Error ? error.message : error ? String(error) : undefined,
  };
}
