"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/base/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DriverWaitTimerModal({
  open,
  onOpenChange,
  minutes,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  minutes: number;
  onSave: (minutes: number) => void;
}) {
  const [draft, setDraft] = useState(String(minutes));

  useEffect(() => {
    if (open) setDraft(String(minutes));
  }, [open, minutes]);

  const parsed = Number(draft);
  const valid = draft.trim() !== "" && Number.isFinite(parsed) && parsed > 0;

  const handleSave = () => {
    if (!valid) return;
    onSave(Math.round(parsed));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Driver Wait Timer</DialogTitle>
          <DialogDescription>
            Mandatory waiting period enforced between the first and second contact attempt on the driver
            agent app. Enforced server-side.
          </DialogDescription>
        </DialogHeader>

        <DialogPanel>
          <div style={{ fontFamily: "var(--font-ui)" }}>
            <Field>
              <FieldLabel>Waiting period (minutes)</FieldLabel>
              <Input
                size="lg"
                type="number"
                min={1}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="15"
              />
            </Field>
          </div>
        </DialogPanel>

        <DialogFooter>
          <Button color="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!valid} onClick={handleSave}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
