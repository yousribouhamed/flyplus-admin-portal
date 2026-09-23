"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/base/button";
import {
  ActionFailure,
  BlockingFailureDialog,
  SectionFailure,
  SystemStatusBanner,
} from "@/components/failure-surfaces";
import { toFailure, type FailureKind } from "@/lib/failures";

const KINDS: FailureKind[] = [
  "offline",
  "timeout",
  "server",
  "permission",
  "session",
  "conflict",
  "notFound",
  "unknown",
];

/** Review harness for the failure surfaces — not linked from the nav. */
export function FailureStatesBoard() {
  const [kind, setKind] = useState<FailureKind>("server");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const [retrying, setRetrying] = useState(false);

  // The reference is random, so the server and the client's first render must
  // agree on a placeholder; the real one arrives in the effect. A `useState`
  // initializer is not enough — that runs during SSR too.
  const [failure, setFailure] = useState(() => ({
    ...toFailure(new Error("demo"), kind),
    reference: "FLY-····",
  }));
  useEffect(() => setFailure(toFailure(new Error("demo"), kind)), [kind]);

  const fakeRetry = () => {
    setRetrying(true);
    window.setTimeout(() => setRetrying(false), 900);
  };

  return (
    <div className="flex flex-col gap-5 pb-10" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">Failure surfaces</h2>
        <p className="mt-1 text-[13px] font-medium leading-5 text-[#667085]">
          Four ways the portal reports trouble, matched to how much the user has to do about it.
          Pick a failure kind to see how each one reads.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {KINDS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setKind(item);
                setRecovered(false);
              }}
              className={`h-8 rounded-lg px-3 text-[13px] font-semibold capitalize transition duration-100 ease-linear ${
                kind === item
                  ? "bg-brand text-white"
                  : "bg-white text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset hover:bg-[#f9fafb]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-2 rounded-lg bg-[#f9fafb] p-3 text-[13px] font-medium text-[#475467] sm:grid-cols-3">
          <p>Retryable: <strong>{failure.retryable ? "yes" : "no"}</strong></p>
          <p>Blocks the user: <strong>{failure.blocking ? "yes" : "no"}</strong></p>
          <p>Reference: <strong>{failure.reference}</strong></p>
        </div>
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h3 className="text-[15px] font-semibold text-[#101828]">1 · System banner</h3>
        <p className="mt-1 mb-4 text-[13px] font-medium text-[#667085]">
          Portal-wide trouble. Auto-retries on a visible countdown, then announces recovery.
        </p>
        <SystemStatusBanner
          failure={recovered ? null : failure}
          recovered={recovered}
          onRetry={() => setRecovered(true)}
        />
        {recovered && (
          <Button color="secondary" className="mt-3 h-8" onClick={() => setRecovered(false)}>
            Break it again
          </Button>
        )}
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h3 className="text-[15px] font-semibold text-[#101828]">2 · Section failure</h3>
        <p className="mt-1 mb-4 text-[13px] font-medium text-[#667085]">
          One card&apos;s data didn&apos;t load. The rest of the page still works.
        </p>
        <SectionFailure failure={failure} onRetry={fakeRetry} retrying={retrying} />
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h3 className="text-[15px] font-semibold text-[#101828]">3 · Action failure</h3>
        <p className="mt-1 mb-4 text-[13px] font-medium text-[#667085]">
          Their click failed. Sits beside the action and stays until resolved — no fading toast.
        </p>
        <ActionFailure failure={failure} onRetry={fakeRetry} onDismiss={() => {}} retrying={retrying} />
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h3 className="text-[15px] font-semibold text-[#101828]">4 · Blocking dialog</h3>
        <p className="mt-1 mb-4 text-[13px] font-medium text-[#667085]">
          Only for <strong>session</strong> and <strong>conflict</strong> — where carrying on would be
          unsafe or misleading. Everything else uses one of the three above.
        </p>
        <Button color="secondary" onClick={() => setDialogOpen(true)} disabled={!failure.blocking}>
          {failure.blocking ? "Show blocking dialog" : "Not blocking — no dialog"}
        </Button>
        <BlockingFailureDialog
          failure={failure}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          primaryLabel={failure.kind === "session" ? "Sign in again" : "Reload booking"}
          onPrimary={() => setDialogOpen(false)}
        />
      </section>
    </div>
  );
}
