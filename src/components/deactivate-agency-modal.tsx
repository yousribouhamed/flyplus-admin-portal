"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/base/button";

/**
 * Confirms deactivating an Agency. Deactivation only blocks future booking
 * activity — existing bookings are untouched.
 */
export function DeactivateAgencyModal({
  open,
  onOpenChange,
  onDeactivate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeactivate: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Deactivate Agency?</DialogTitle>
          <DialogDescription>
            Users of this Agency will no longer be able to create or manage bookings. Existing bookings
            will not be affected.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button color="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-[#e11d25] shadow-[inset_0_0_0_1px_rgba(127,29,29,0.35)] hover:brightness-95"
            onClick={() => {
              onDeactivate();
              onOpenChange(false);
            }}
          >
            Deactivate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
