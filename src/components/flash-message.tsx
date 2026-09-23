"use client";

import { useEffect, useState } from "react";
import { takeFlash, type Flash } from "@/lib/flash";
import { Check, InfoCircle } from "@/icons";

/**
 * Shows the confirmation left behind by the previous page, once.
 *
 * Mounted inside AppShell so every CRUD landing — the new record's view page,
 * the updated record, the list after a delete — reports what just happened
 * without each board wiring up its own banner.
 */
export function FlashMessage() {
  const [flash, setFlash] = useState<Flash | null>(null);

  // sessionStorage isn't available during SSR, so read after mount.
  // Strict Mode runs effects twice in dev: the first pass consumes the flash,
  // the second gets null — so only overwrite when there's actually something.
  useEffect(() => {
    const next = takeFlash();
    if (next) setFlash(next);
  }, []);

  useEffect(() => {
    if (!flash) return;
    // Long enough to land, read, and still be there if the page was slow to
    // settle; Dismiss is there for anyone who wants it gone sooner.
    const timer = window.setTimeout(() => setFlash(null), 8000);
    return () => window.clearTimeout(timer);
  }, [flash]);

  if (!flash) return null;
  const success = flash.tone !== "info";

  return (
    <div
      role="status"
      className={`mb-5 flex items-center gap-2.5 rounded-lg px-4 py-3 text-[14px] font-semibold ${
        success ? "bg-[#ecfdf3] text-[#067647]" : "bg-[#eff8ff] text-[#175cd3]"
      }`}
    >
      {success ? <Check width={16} height={16} /> : <InfoCircle width={16} height={16} />}
      {flash.message}
      <button
        type="button"
        onClick={() => setFlash(null)}
        aria-label="Dismiss message"
        className="ms-auto text-[13px] font-semibold opacity-70 transition duration-100 ease-linear hover:opacity-100"
      >
        Dismiss
      </button>
    </div>
  );
}
