import type { FC, SVGProps } from "react";
import {
  Grid,
  Layout,
  Layers,
  Sparkles,
  Settings,
  Book,
  FileText,
} from "@/icons";

export type ActiveSubItem =
  // Top level
  | "Dashboard"
  | "Profile"
  // Operations
  | "Live View"
  | "Control Tower"
  | "Customer Booking"
  | "Agency Booking"
  | "Left Behind"
  | "Jobs & Tasks"
  | "Failed Deliveries"
  // Configurations
  | "Airport"
  | "Airlines"
  | "Agencies"
  | "Desks"
  | "Vehicles"
  | "Agent Management"
  | "Slots+"
  | "Analytics"
  // Roles & Permissions
  | "Roles"
  | "Users"
  // Extended Settings
  | "Service Coverage"
  | "Incidents"
  // Others
  | "Help Center"
  | "Knowledge Base"
  | "Cancellations";

export interface SubItem {
  label: ActiveSubItem;
  href: string;
}

export interface NavGroup {
  type: "group";
  label: string;
  icon: FC<SVGProps<SVGSVGElement>>;
  items: SubItem[];
}

export interface NavLinkItem {
  type: "link";
  label: string;
  icon: FC<SVGProps<SVGSVGElement>>;
  href: string;
}

export type NavEntry = NavGroup | NavLinkItem | { type: "divider" } | { type: "section"; label: string };

const operationsGroup: NavGroup = {
  type: "group",
  label: "Operations",
  icon: Layout,
  items: [
    { label: "Live View", href: "/live-view" },
    { label: "Control Tower", href: "/control-tower" },
    { label: "Customer Booking", href: "/" },
    { label: "Agency Booking", href: "/agency-booking" },
    { label: "Left Behind", href: "/left-behind" },
    { label: "Jobs & Tasks", href: "/jobs-tasks" },
    { label: "Failed Deliveries", href: "/failed-deliveries" },
  ],
};

const configurationsGroup: NavGroup = {
  type: "group",
  label: "Configurations",
  icon: Layers,
  items: [
    { label: "Airport", href: "/airport" },
    { label: "Airlines", href: "/airlines" },
    { label: "Agencies", href: "/travel-agency" },
    { label: "Desks", href: "/desks" },
    { label: "Vehicles", href: "/vehicles" },
    { label: "Agent Management", href: "/agent-management" },
    { label: "Slots+", href: "/agent-management?view=slots" },
    { label: "Analytics", href: "/analytics" },
  ],
};

const rolesGroup: NavGroup = {
  type: "group",
  label: "Roles & Permessions",
  icon: Sparkles,
  items: [
    { label: "Roles", href: "/roles" },
    { label: "Users", href: "/users" },
  ],
};

const extendedSettingsGroup: NavGroup = {
  type: "group",
  label: "Extended Settings",
  icon: Settings,
  items: [
    { label: "Service Coverage", href: "/service-coverage" },
    { label: "Incidents", href: "/incidents" },
  ],
};

export const navigation: NavEntry[] = [
  { type: "link", label: "Dashboard", icon: Grid, href: "/dashboard" },
  operationsGroup,
  { type: "divider" },
  configurationsGroup,
  rolesGroup,
  extendedSettingsGroup,
  { type: "divider" },
  { type: "section", label: "Others" },
  { type: "link", label: "Knowledge Base", icon: Book, href: "/knowledge-base" },
  { type: "link", label: "Help Center", icon: Book, href: "/help-center" },
  { type: "link", label: "Cancellations", icon: FileText, href: "/cancellations" },
];

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Derives the breadcrumb trail for a screen from the nav structure,
 * e.g. "Customer Booking" -> Dashboard / Operations / Customer Booking.
 */
export function getBreadcrumb(active: ActiveSubItem): Crumb[] {
  if (active === "Dashboard") return [{ label: "Dashboard" }];

  const crumbs: Crumb[] = [{ label: "Dashboard", href: "/dashboard" }];

  for (const entry of navigation) {
    if (entry.type !== "group") continue;
    const match = entry.items.find((item) => item.label === active);
    if (match) {
      crumbs.push({ label: entry.label, href: entry.items[0]?.href });
      crumbs.push({ label: match.label });
      return crumbs;
    }
  }

  crumbs.push({ label: active });
  return crumbs;
}
