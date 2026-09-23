import { NextResponse } from "next/server";

/**
 * A real endpoint for removing baggage, so the failure surfaces can be seen
 * firing on genuine HTTP responses rather than a simulated switch.
 *
 * In-memory only — it resets when the dev server restarts. That's fine: its job
 * is to produce honest 409/422/500 responses from honest preconditions.
 */
const quantities = new Map<string, number>();
const versions = new Map<string, number>();

function state(booking: string) {
  if (!quantities.has(booking)) {
    quantities.set(booking, 5);
    versions.set(booking, 1);
  }
  return { quantity: quantities.get(booking)!, version: versions.get(booking)! };
}

export async function GET(_request: Request, { params }: { params: Promise<{ booking: string }> }) {
  const { booking } = await params;
  return NextResponse.json(state(decodeURIComponent(booking)));
}

export async function DELETE(request: Request, { params }: { params: Promise<{ booking: string }> }) {
  const { booking: raw } = await params;
  const booking = decodeURIComponent(raw);
  const current = state(booking);

  const body = (await request.json().catch(() => ({}))) as { removed?: number; version?: number };
  const removed = Number(body.removed ?? 0);

  // Real optimistic-concurrency check: a second tab holding an older version
  // loses, exactly as it would against a database row version.
  if (typeof body.version === "number" && body.version !== current.version) {
    return NextResponse.json(
      { error: "version_mismatch", currentVersion: current.version },
      { status: 409 },
    );
  }

  // Real invariant: you cannot remove more bags than the booking has.
  if (removed <= 0 || removed > current.quantity) {
    return NextResponse.json({ error: "invalid_quantity" }, { status: 422 });
  }

  const next = current.quantity - removed;
  quantities.set(booking, next);
  versions.set(booking, current.version + 1);

  return NextResponse.json({ quantity: next, version: current.version + 1 });
}
