"use client";

import { useState } from "react";
import { Button } from "@/components/base/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogPanel,
} from "@/components/ui/dialog";

export type HelpCenterItemType = "Policy" | "FAQ" | "Article" | "Contact & Support";

export type HelpCenterDeleteTarget = {
  type: HelpCenterItemType;
  label: string;
};

export function HelpCenterDeleteAction({
  type,
  label,
  onDeleted,
}: HelpCenterDeleteTarget & { onDeleted: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        className="bg-[#e11d25] text-white ring-1 ring-[#b91c1c] ring-inset hover:bg-[#c91820] hover:brightness-100"
        onClick={() => setOpen(true)}
      >
        Delete
      </Button>
      <HelpCenterDeleteModal
        target={{ type, label }}
        open={open}
        onOpenChange={setOpen}
        onConfirm={onDeleted}
      />
    </>
  );
}

export function HelpCenterDeleteModal({
  target,
  open,
  onOpenChange,
  onConfirm,
}: {
  target: HelpCenterDeleteTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm?: () => void;
}) {
  const type = target?.type ?? "Article";
  const label = target?.label ?? "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="grid gap-5">
            <span className="grid size-12 place-items-center rounded-xl border border-[#d0d5dd] bg-white text-[#e11d25] shadow-[0_1px_2px_rgba(16,24,40,0.08)]">
              <TrashIcon />
            </span>

            <div>
              <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">
                Delete {type}
              </h2>
              <p className="mt-2 text-[15px] font-medium leading-6 text-[#525252]">
                Are you sure you want to delete <span className="font-semibold">“{label}”</span>?
                This action cannot be undone.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DialogClose
                render={
                  <Button color="secondary" className="h-10 text-[14px]">
                    Cancel
                  </Button>
                }
              />
              <Button
                className="h-10 bg-[#e11d25] text-[14px] text-white ring-1 ring-[#b91c1c] ring-inset hover:bg-[#c91820] hover:brightness-100"
                onClick={() => {
                  onOpenChange(false);
                  onConfirm?.();
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </DialogPanel>
      </DialogContent>
    </Dialog>
  );
}

function TrashIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 6h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M8 6V4.8C8 3.8 8.8 3 9.8 3h4.4C15.2 3 16 3.8 16 4.8V6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M19 6 18.2 19.1A2 2 0 0 1 16.2 21H7.8A2 2 0 0 1 5.8 19.1L5 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M10 11v5M14 11v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
