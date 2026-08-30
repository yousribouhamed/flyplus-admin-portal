"use client";

import { useState } from "react";
import { Button } from "@/components/base/button";
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal";

export function EditDeleteAction({
  title,
  label,
  onDeleted,
  buttonLabel = "Delete",
}: {
  title: string;
  label: string;
  onDeleted: () => void;
  buttonLabel?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        className="bg-[#e11d25] text-white ring-1 ring-[#b91c1c] ring-inset hover:bg-[#c91820] hover:brightness-100"
        onClick={() => setOpen(true)}
      >
        {buttonLabel}
      </Button>
      <DeleteConfirmationModal
        title={title}
        label={label}
        open={open}
        onOpenChange={setOpen}
        onDelete={() => {
          setOpen(false);
          onDeleted();
        }}
      />
    </>
  );
}
