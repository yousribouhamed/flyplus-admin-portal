"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/base/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Failure } from "@/lib/failures";
import { Alert, Check, InfoCircle } from "@/icons";

/* -------------------------------------------------------------------------- */
/*  Shared bits                                                                */
/* -------------------------------------------------------------------------- */

/** The reference is the point of the whole thing — make it easy to hand over. */
function ReferenceChip({ reference }: { reference: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(reference);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
      className="inline-flex items-center gap-1.5 rounded-md bg-white px-2 py-1 font-mono text-[12px] font-semibold text-[#475467] ring-1 ring-[#eaecf0] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
      aria-label={`Copy reference ${reference}`}
    >
      {copied ? <Check width={13} height={13} className="text-[#067647]" /> : null}
      {copied ? "Copied" : reference}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  1 — Section level: one card's data failed, the rest of the page is fine    */
/* -------------------------------------------------------------------------- */

/**
 * Replaces the *contents* of a card, never the page. An operations user looking
 * at six cards shouldn't lose the five that loaded because the sixth didn't.
 */
export function SectionFailure({
  failure,
  onRetry,
  retrying,
}: {
  failure: Failure;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed border-[#e4e7ec] bg-[#fcfcfd] px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-[#fef3f2] text-[#b42318]">
        <Alert width={20} height={20} />
      </span>
      <p className="mt-4 text-[15px] font-semibold text-[#101828]">{failure.title}</p>
      <p className="mt-1 max-w-[460px] text-[13px] font-medium leading-5 text-[#667085]">
        {failure.message}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {failure.retryable && onRetry && (
          <Button color="secondary" onClick={onRetry} disabled={retrying}>
            {retrying ? "Retrying…" : "Try again"}
          </Button>
        )}
        <ReferenceChip reference={failure.reference} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2 — Action level: their click failed. Stays put until resolved.            */
/* -------------------------------------------------------------------------- */

/**
 * Sits next to the action that failed rather than toasting. A toast that fades
 * after four seconds is the wrong home for an error the user has to act on —
 * this persists, keeps the Retry within reach, and doesn't block the form
 * behind a dialog they'd have to dismiss before fixing anything.
 */
export function ActionFailure({
  failure,
  onRetry,
  onDismiss,
  retrying,
}: {
  failure: Failure;
  onRetry?: () => void;
  onDismiss?: () => void;
  retrying?: boolean;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-start gap-3 rounded-lg border border-[#fda29b] bg-[#fffbfa] px-4 py-3"
    >
      <span className="mt-0.5 shrink-0 text-[#b42318]">
        <Alert width={18} height={18} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-[#b42318]">{failure.title}</p>
        <p className="mt-0.5 text-[13px] font-medium leading-5 text-[#667085]">{failure.message}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {failure.retryable && onRetry && (
            <Button color="secondary" className="h-8" onClick={onRetry} disabled={retrying}>
              {retrying ? "Retrying…" : "Try again"}
            </Button>
          )}
          {onDismiss && (
            <Button color="secondary" className="h-8" onClick={onDismiss}>
              Dismiss
            </Button>
          )}
          <ReferenceChip reference={failure.reference} />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3 — System level: the portal itself is degraded                           */
/* -------------------------------------------------------------------------- */

/**
 * One persistent strip under the header for portal-wide trouble, with a visible
 * auto-retry countdown so the common case — a blip that heals itself — needs no
 * decision from anyone. Recovery is announced, then the strip leaves.
 */
export function SystemStatusBanner({
  failure,
  onRetry,
  recovered,
  retrySeconds = 15,
}: {
  failure: Failure | null;
  onRetry: () => void;
  recovered?: boolean;
  retrySeconds?: number;
}) {
  const [seconds, setSeconds] = useState(retrySeconds);

  useEffect(() => {
    if (!failure || !failure.retryable) return;
    setSeconds(retrySeconds);
  }, [failure, retrySeconds]);

  useEffect(() => {
    if (!failure || !failure.retryable) return;
    if (seconds <= 0) {
      onRetry();
      return;
    }
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [failure, seconds, onRetry]);

  if (recovered) {
    return (
      <div
        role="status"
        className="flex items-center gap-2 rounded-lg bg-[#ecfdf3] px-4 py-2.5 text-[13px] font-semibold text-[#067647]"
      >
        <Check width={16} height={16} />
        Connection restored — everything is up to date.
      </div>
    );
  }

  if (!failure) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-[#fffaeb] px-4 py-2.5"
    >
      <span className="shrink-0 text-[#b54708]">
        <InfoCircle width={16} height={16} />
      </span>
      <p className="text-[13px] font-semibold text-[#93370d]">{failure.title}</p>
      <p className="text-[13px] font-medium text-[#b54708]">{failure.message}</p>
      <div className="ms-auto flex items-center gap-2">
        {failure.retryable && (
          <span className="text-[12px] font-medium text-[#b54708]" aria-live="polite">
            Retrying in {seconds}s
          </span>
        )}
        <Button color="secondary" className="h-8" onClick={onRetry}>
          Retry now
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  4 — Blocking: the only case that earns a dialog                            */
/* -------------------------------------------------------------------------- */

/**
 * Reserved for failures where carrying on would be unsafe or misleading —
 * signed out, or someone else changed the record underneath you. Everything
 * else uses one of the three surfaces above.
 */
export function BlockingFailureDialog({
  failure,
  open,
  onOpenChange,
  primaryLabel,
  onPrimary,
}: {
  failure: Failure | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  primaryLabel: string;
  onPrimary: () => void;
}) {
  if (!failure) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fef3f2] text-[#b42318]">
              <Alert width={20} height={20} />
            </span>
            <DialogTitle>{failure.title}</DialogTitle>
          </div>
          <DialogDescription>{failure.message}</DialogDescription>
        </DialogHeader>
        <DialogPanel scrollFade={false}>
          <div className="flex items-center gap-2 text-[13px] font-medium text-[#667085]">
            If you need help, quote
            <ReferenceChip reference={failure.reference} />
          </div>
        </DialogPanel>
        <DialogFooter>
          {/* No Cancel: dismissing would leave them on a screen that can't work. */}
          <Button onClick={onPrimary}>{primaryLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Wraps a card body: shows the failure instead of children when one is present. */
export function FailureBoundary({
  failure,
  onRetry,
  retrying,
  children,
}: {
  failure: Failure | null;
  onRetry?: () => void;
  retrying?: boolean;
  children: ReactNode;
}) {
  if (failure) return <SectionFailure failure={failure} onRetry={onRetry} retrying={retrying} />;
  return <>{children}</>;
}
