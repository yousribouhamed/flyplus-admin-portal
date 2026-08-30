import type { ReactNode } from "react";

export const statusBadgeColors = {
  "Pending Details": { background: "#FEF3C7", text: "#92400E" },
  "Bag Details Required": { background: "#FFEDD5", text: "#9A3412" },
  Pending: { background: "#FEF3C7", text: "#92400E" },
  Paid: { background: "#DCFCE7", text: "#166534" },
  Scheduled: { background: "#DBEAFE", text: "#1E40AF" },
  "In Pickup": { background: "#DBEAFE", text: "#1E40AF" },
  "En Route to Airport": { background: "#CFFAFE", text: "#155E75" },
  "Check-in": { background: "#DBEAFE", text: "#1E40AF" },
  "In Flight": { background: "#E0F2FE", text: "#075985" },
  Planning: { background: "#EDE9FE", text: "#5B21B6" },
  "In Transit": { background: "#CCFBF1", text: "#115E59" },
  Checkout: { background: "#E0E7FF", text: "#3730A3" },
  "Delivery Scheduled": { background: "#DBEAFE", text: "#1E40AF" },
  "Pickup from Airport": { background: "#E0F2FE", text: "#075985" },
  "Out for Delivery": { background: "#CCFBF1", text: "#115E59" },
  "Delivery Failed": { background: "#FEE2E2", text: "#991B1B" },
  Delivered: { background: "#DCFCE7", text: "#166534" },
  "Partially Delivered": { background: "#FEF3C7", text: "#92400E" },
  "Service Partner": { background: "#60C6FA", text: "#1E518A" },
  "On Track": { background: "#DCFCE7", text: "#166534" },
  "At Risk": { background: "#FFEDD5", text: "#9A3412" },
  Critical: { background: "#FEE2E2", text: "#991B1B" },
} as const;

export type StatusBadgeTone = keyof typeof statusBadgeColors;

interface StatusBadgeProps {
  tone: StatusBadgeTone;
  children?: ReactNode;
  className?: string;
}

export function StatusBadge({ tone, children, className = "" }: StatusBadgeProps) {
  const colors = statusBadgeColors[tone];

  return (
    <span
      className={`inline-flex h-6 items-center justify-center whitespace-nowrap rounded-full px-2.5 text-[12px] font-medium leading-none ${className}`}
      style={{ backgroundColor: colors.background, color: colors.text }}
    >
      {children ?? tone}
    </span>
  );
}
