"use client";

import { useState } from "react";
import { Button } from "@/components/base/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { OtpCodeField } from "@/components/otp-code-field";
import { ChevronLeft } from "@/icons";

/**
 * Admin-generated authorization code. This is the portal's single admin
 * authorization step — back-office actions that bypass passenger consent
 * (removing baggage, closing a request) confirm through here.
 *
 * Not to be confused with a *passenger* OTP: this code goes to the admin, and
 * carries no customer approval. Actions that need the passenger's consent must
 * not use this modal.
 */
export function AdminAuthorizationModal({
  open,
  onOpenChange,
  onAuthorized,
  title = "Admin authorization required",
  description,
  confirmLabel = "Authorize",
  onBack,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthorized: () => void;
  title?: string;
  description: string;
  confirmLabel?: string;
  /** Renders a back arrow — use when this modal follows a confirmation step. */
  onBack?: () => void;
}) {
  const [code, setCode] = useState("");
  const canConfirm = code.length === 6;

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) setCode("");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[440px]" showCloseButton>
        <DialogHeader>
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                aria-label="Back to confirmation"
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-fg-primary transition duration-100 ease-linear hover:bg-secondary_hover"
                onClick={() => {
                  // Hand control back to the caller — it owns which step is
                  // visible, so calling onOpenChange here would close the
                  // whole flow instead of stepping back one screen.
                  setCode("");
                  onBack();
                }}
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
            )}
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription className="font-medium text-primary">{description}</DialogDescription>
        </DialogHeader>
        <DialogPanel scrollFade={false}>
          <div className="grid gap-3">
            <p className="text-[14px] font-medium text-primary">
              Authorization code <span className="text-error-primary">*</span>
            </p>
            <OtpCodeField
              value={code}
              onValueChange={setCode}
              label="Admin authorization code"
              variant="filled"
            />
            <button
              type="button"
              className="justify-self-center text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95"
              onClick={() => setCode("")}
            >
              Resend code
            </button>
          </div>
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button color="secondary">Cancel</Button>} />
          <Button
            disabled={!canConfirm}
            onClick={() => {
              onAuthorized();
              handleOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
