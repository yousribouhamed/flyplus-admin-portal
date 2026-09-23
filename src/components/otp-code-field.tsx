"use client";

import { OTPField, OTPFieldInput } from "@/components/ui/otp-field";

/**
 * The portal's 6-digit code input. One component so every OTP — auth, admin
 * authorization, booking link, left-behind completion, document upload — is the
 * same size and shape.
 *
 * A grid rather than the primitive's flex, so the boxes divide the container
 * width evenly instead of sitting at a fixed size and leaving dead space.
 * The `!` modifiers are required: `OTPFieldInput` sizes itself through
 * `sm:in-[[data-slot=otp-field]]:size-*` variants that plain utilities can't
 * outrank.
 */
export function OtpCodeField({
  value,
  onValueChange,
  label,
  variant = "outline",
}: {
  value: string;
  onValueChange: (next: string) => void;
  label: string;
  /** "filled" is the borderless grey box used inside dark-header modals. */
  variant?: "outline" | "filled";
}) {
  return (
    <OTPField
      value={value}
      onValueChange={onValueChange}
      length={6}
      size="lg"
      className="grid grid-cols-6 gap-2"
      aria-label={label}
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <OTPFieldInput
          key={index}
          className={`h-[68px]! w-full! rounded-xl text-[24px]! leading-[68px]! font-semibold ${
            variant === "filled"
              ? "border-0 bg-secondary shadow-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/24"
              : ""
          }`}
        />
      ))}
    </OTPField>
  );
}
