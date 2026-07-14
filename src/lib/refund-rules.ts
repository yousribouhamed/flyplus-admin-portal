/**
 * Fly+ Refund Eligibility & Compliance engine.
 *
 * Encodes the fare-rule matrix used when an admin cancels a booking. All refund
 * amounts are computed here (not in the UI) so the calculation basis stays
 * auditable and visible in one place.
 *
 * ── Eligibility matrix (from Fly+ compliance policy) ─────────────────────────
 *  A. FULL REFUND
 *    1. Cancellation within 24h of booking AND departure > 3 days away.
 *       → Full refund including service fees.
 *    2. Operational issue / service failure (Fly+, airport, or airline fault)
 *       e.g. flight cancellation, baggage mishandling, Fly+ logistics failure.
 *       → Full refund to original method or as future travel credit.
 *  B. PARTIAL REFUND (depends on fare rules)
 *    3. Passenger-requested cancellation outside the 24h window.
 *       → Partial refund per fare rules.
 *  C. NON-REFUNDABLE
 *    4. Last-minute cancellation (< 3 days before departure) not due to Fly+ /
 *       airport / airline. → No refund on non-refundable fares; partial on
 *       refundable fares.
 *    5. Policy violation / fraudulent booking / misuse. → No refund, immediate.
 *
 *  Processing time for any refund: 7–30 business days depending on method.
 */

export type PaymentMethod = "card" | "credit";
export type RefundEligibility = "full" | "partial" | "none";
export type RefundDestination = "card" | "credit";

export type ReasonCategory =
  | "within-24h"
  | "operational-failure"
  | "passenger-request"
  | "last-minute"
  | "policy-violation"
  | "other";

export interface CancellationReason {
  value: ReasonCategory;
  label: string;
  /** Short helper shown under the reason describing the policy it maps to. */
  hint: string;
}

/** Reasons offered in the cancellation modal, ordered most→least favourable. */
export const CANCELLATION_REASONS: CancellationReason[] = [
  {
    value: "within-24h",
    label: "Cancelled within 24h of booking",
    hint: "Full refund if departure is more than 3 days away.",
  },
  {
    value: "operational-failure",
    label: "Operational issue / service failure (Fly+, airport, or airline)",
    hint: "Flight cancellation, baggage mishandling, or Fly+ logistics failure — full refund.",
  },
  {
    value: "passenger-request",
    label: "Passenger request (outside 24h window)",
    hint: "Partial refund based on fare rules.",
  },
  {
    value: "last-minute",
    label: "Last-minute cancellation (less than 3 days to departure)",
    hint: "Non-refundable fares get no refund; refundable fares get a partial refund.",
  },
  {
    value: "policy-violation",
    label: "Policy violation / fraudulent booking",
    hint: "No refund — cancellation is immediate.",
  },
  {
    value: "other",
    label: "Other reason",
    hint: "Routed to manual review — partial refund pending assessment.",
  },
];

export interface RefundEvaluation {
  eligibility: RefundEligibility;
  /** Human label for the eligibility, e.g. "Full refund". */
  refundLabel: string;
  /** Computed refund amount in SAR. */
  refundAmount: number;
  processingTime: string;
  /** Policy note explaining the outcome, shown to the admin. */
  note: string;
  /** Where the refund may be sent, given the original payment method. */
  allowedDestinations: RefundDestination[];
}

/**
 * A flat, non-refundable service fee (SAR) withheld from partial refunds.
 * Full refunds ("within-24h", "operational-failure") explicitly INCLUDE fees.
 */
const SERVICE_FEE = 25;

/** Share of the total returned on a partial (fare-rule) refund. */
const PARTIAL_REFUND_RATE = 0.5;

export function evaluateRefund({
  reasonCategory,
  paymentMethod,
  total,
  departureWithin3Days,
  refundableFare,
}: {
  reasonCategory: ReasonCategory | "";
  paymentMethod: PaymentMethod;
  total: number;
  /** True when departure is < 3 days away (affects within-24h & last-minute). */
  departureWithin3Days: boolean;
  /** Whether the fare itself is refundable (affects last-minute case). */
  refundableFare: boolean;
}): RefundEvaluation {
  // App-credit payments can only ever be returned as credit; card payments may
  // go back to the card or be converted to travel credit.
  const allowedDestinations: RefundDestination[] =
    paymentMethod === "card" ? ["card", "credit"] : ["credit"];

  const partialAmount = Math.max(0, Math.round(total * PARTIAL_REFUND_RATE) - SERVICE_FEE);

  const base = { processingTime: "7–30 business days", allowedDestinations };

  switch (reasonCategory) {
    case "within-24h":
      // Full refund incl. fees, but only if departure is still >3 days away;
      // otherwise it collapses to the last-minute rule.
      if (departureWithin3Days) {
        return {
          ...base,
          eligibility: "partial",
          refundLabel: "Partial refund",
          refundAmount: partialAmount,
          note: "Within 24h of booking, but departure is under 3 days away — partial refund per fare rules.",
        };
      }
      return {
        ...base,
        eligibility: "full",
        refundLabel: "Full refund",
        refundAmount: total,
        note: "Cancelled within 24h of booking and departure is more than 3 days away — full refund including service fees.",
      };

    case "operational-failure":
      return {
        ...base,
        eligibility: "full",
        refundLabel: "Full refund",
        refundAmount: total,
        note: "Service could not be fulfilled due to a Fly+, airport, or airline issue — full refund to the original method or as travel credit.",
      };

    case "passenger-request":
      return {
        ...base,
        eligibility: "partial",
        refundLabel: "Partial refund",
        refundAmount: partialAmount,
        note: "Passenger-requested cancellation outside the 24h window — partial refund based on fare rules.",
      };

    case "last-minute":
      if (refundableFare) {
        return {
          ...base,
          eligibility: "partial",
          refundLabel: "Partial refund",
          refundAmount: partialAmount,
          note: "Less than 3 days to departure on a refundable fare — partial refund based on fare rules.",
        };
      }
      return {
        ...base,
        eligibility: "none",
        refundLabel: "Non-refundable",
        refundAmount: 0,
        note: "Less than 3 days to departure on a non-refundable fare and not a Fly+/airport/airline issue — no refund.",
      };

    case "policy-violation":
      return {
        ...base,
        eligibility: "none",
        refundLabel: "Non-refundable",
        refundAmount: 0,
        note: "Cancelled due to a policy violation or fraudulent activity — no refund. Cancellation is immediate.",
      };

    case "other":
      return {
        ...base,
        eligibility: "partial",
        refundLabel: "Partial refund (manual review)",
        refundAmount: partialAmount,
        note: "Reason requires manual review — a partial refund is estimated pending assessment.",
      };

    default:
      return {
        ...base,
        eligibility: "none",
        refundLabel: "Select a reason",
        refundAmount: 0,
        note: "Select a cancellation reason to check refund eligibility against the fare rules.",
      };
  }
}

/** Deterministic demo payment method so both card & credit paths are reachable. */
export function paymentMethodForId(id: string): PaymentMethod {
  const sum = id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return sum % 2 === 0 ? "card" : "credit";
}
