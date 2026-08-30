"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/base/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export interface NewVehicleType {
  name: string;
  capacity: string;
  oversized: boolean;
}

export function AddVehicleTypeModal({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (type: NewVehicleType) => void;
}) {
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [oversized, setOversized] = useState(false);

  const reset = () => {
    setName("");
    setCapacity("");
    setOversized(false);
  };

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) reset();
  };

  const valid = name.trim() !== "" && capacity.trim() !== "";

  const handleAdd = () => {
    if (!valid) return;
    onAdd({ name: name.trim(), capacity: capacity.trim(), oversized });
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Add New Vehicle Type</DialogTitle>
        </DialogHeader>

        <DialogPanel>
          <div className="flex flex-col gap-5" style={{ fontFamily: "var(--font-ui)" }}>
            <Field>
              <FieldLabel>
                Vehicle type name<span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                size="lg"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Extra-large van"
              />
            </Field>

            <Field>
              <FieldLabel>
                Estimated bag capacity<span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                size="lg"
                type="number"
                min={0}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="e.g., 12"
              />
            </Field>

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[15px] font-semibold text-[#101828]">Oversized Bags Support</p>
                <p className="mt-1 text-[13px] font-medium text-[#667085]">
                  Can this vehicle handle oversized luggage?
                </p>
              </div>
              <Switch checked={oversized} onCheckedChange={setOversized} />
            </div>
          </div>
        </DialogPanel>

        <DialogFooter>
          <Button color="secondary" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleAdd} disabled={!valid}>
            Add Vehicle Type
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
