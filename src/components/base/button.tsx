import type { ButtonHTMLAttributes, FC, ReactNode, SVGProps } from "react";
import { cx } from "@/utils/cx";

type ButtonColor = "primary" | "secondary";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  color?: ButtonColor;
  iconLeading?: FC<SVGProps<SVGSVGElement>>;
  children: ReactNode;
}

const colors: Record<ButtonColor, string> = {
  primary:
    "bg-brand text-white ring-1 ring-transparent ring-inset hover:brightness-95",
  secondary:
    "bg-white text-[#344054] ring-1 ring-[#d0d5dd] ring-inset hover:bg-[#f9fafb]",
};

/**
 * Design-system primary/secondary button.
 * The primary style matches the "+ Add Airline Link" CTA used across the app.
 */
export function Button({
  color = "primary",
  iconLeading: Icon,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={cx(
        "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 text-[14px] font-semibold whitespace-nowrap shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear disabled:cursor-not-allowed disabled:opacity-50",
        colors[color],
        className,
      )}
    >
      {Icon && <Icon width={16} height={16} />}
      {children}
    </button>
  );
}
