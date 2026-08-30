"use client";

import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/base/button";
import { accessRestrictedCopy } from "@/lib/permissions";

/**
 * Shown in place of a screen the signed-in user may not open.
 * Deliberately plain-language — no "Unauthorized", no status codes.
 */
export function AccessRestricted({
  description = accessRestrictedCopy.booking,
  backHref,
  backLabel = "Go back",
}: {
  description?: string;
  backHref?: string;
  backLabel?: string;
}) {
  const router = useRouter();

  return (
    <div className="flex min-h-[60vh] items-center justify-center" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="w-full max-w-[440px] rounded-2xl border border-[#eaecf0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#fef3f2] text-[#b42318]">
          <Lock className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-[20px] font-semibold text-[#101828]">{accessRestrictedCopy.title}</h1>
        <p className="mt-2 text-[14px] font-medium text-[#667085]">{description}</p>
        <div className="mt-6 flex justify-center">
          <Button
            color="secondary"
            onClick={() => (backHref ? router.push(backHref) : router.back())}
          >
            {backLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Inline notice for an action the user may not perform — use next to or in
 * place of the disabled control rather than swapping out the whole screen.
 */
export function PermissionDeniedNotice({
  message = accessRestrictedCopy.action,
  className = "",
}: {
  message?: string;
  className?: string;
}) {
  return (
    <p
      role="status"
      className={`inline-flex items-center gap-2 rounded-lg bg-[#fef3f2] px-3 py-2 text-[13px] font-medium text-[#b42318] ${className}`}
    >
      <Lock className="size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
