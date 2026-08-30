"use client";

import { useState, type FC, type ReactNode, type SVGProps } from "react";
import Link from "next/link";
import {
  navigation,
  type ActiveSubItem,
  type NavGroup,
  type NavLinkItem,
} from "@/config/navigation";
import { Search, ChevronDown } from "../icons";

export type { ActiveSubItem };

function Logo() {
  return (
    <img
      src="/fly-plus-logo.svg"
      alt="Fly+"
      className="h-10 w-auto object-contain"
    />
  );
}

interface SidebarProps {
  activeSubItem?: ActiveSubItem;
}

export default function Sidebar({ activeSubItem = "Customer Booking" }: SidebarProps) {
  return (
    <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-[#eaecf0] bg-white">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-5 px-4 py-5">
          <div className="flex h-10 items-center px-2">
            <Logo />
          </div>

          <div className="flex h-10 items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
            <Search width={16} height={16} className="text-[#98a2b3]" />
            <input
              placeholder="Search navigation"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
            />
            <span className="grid size-5 place-items-center rounded-md border border-[#d0d5dd] text-[11px] font-medium text-[#98a2b3] shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              /
            </span>
          </div>
        </div>

        <nav className="px-3 pb-6">
          <ul className="flex flex-col gap-1">
            {navigation.map((entry, index) => {
              if (entry.type === "divider") {
                return (
                  <li key={`divider-${index}`} className="py-2">
                    <div className="h-px bg-[#eaecf0]" />
                  </li>
                );
              }

              if (entry.type === "section") {
                return (
                  <li key={`section-${entry.label}`} className="px-3 pb-1 pt-2">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#98a2b3]">
                      {entry.label}
                    </p>
                  </li>
                );
              }

              if (entry.type === "group") {
                return (
                  <li key={entry.label}>
                    <NavGroupItem group={entry} activeSubItem={activeSubItem} />
                  </li>
                );
              }

              return (
                <li key={entry.label}>
                  <NavLink item={entry} activeSubItem={activeSubItem} />
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

    </aside>
  );
}

function NavGroupItem({
  group,
  activeSubItem,
}: {
  group: NavGroup;
  activeSubItem: ActiveSubItem;
}) {
  const containsActive = group.items.some((item) => item.label === activeSubItem);
  const [open, setOpen] = useState(containsActive);

  return (
    <>
      <NavButton
        icon={group.icon}
        isActive={containsActive}
        onClick={() => setOpen((v) => !v)}
        trailing={
          <ChevronDown
            width={16}
            height={16}
            className={`text-[#667085] transition-transform duration-150 ${
              open ? "" : "-rotate-90"
            }`}
          />
        }
      >
        {group.label}
      </NavButton>

      {open && (
        <ul className="ml-5 mt-1 flex flex-col gap-0.5 border-l border-[#eaecf0] pl-3">
          {group.items.map((sub) => {
            const isActive = sub.label === activeSubItem;

            return (
              <li key={sub.label}>
                <Link
                  href={sub.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative flex h-9 items-center rounded-md px-3 text-[14px] font-semibold transition duration-100 ease-linear ${
                    isActive
                      ? "bg-[#f9fafb] text-[#344054]"
                      : "text-[#667085] hover:bg-[#f9fafb] hover:text-[#344054]"
                  }`}
                >
                  {isActive && (
                    <span className="absolute -left-[13px] top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-brand" />
                  )}
                  <span className="truncate">{sub.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function NavButton({
  icon: Icon,
  isActive,
  trailing,
  onClick,
  children,
}: {
  icon: FC<SVGProps<SVGSVGElement>>;
  isActive?: boolean;
  trailing?: ReactNode;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-[14px] font-semibold transition duration-100 ease-linear ${
        isActive
          ? "bg-[#f9fafb] text-[#344054]"
          : "text-[#667085] hover:bg-[#f9fafb] hover:text-[#344054]"
      }`}
    >
      <Icon
        width={20}
        height={20}
        className={isActive ? "text-[#344054]" : "text-[#98a2b3] group-hover:text-[#667085]"}
      />
      <span className="truncate">{children}</span>
      {trailing && <span className="ml-auto shrink-0">{trailing}</span>}
    </button>
  );
}

function NavLink({
  item,
  activeSubItem,
}: {
  item: NavLinkItem;
  activeSubItem?: ActiveSubItem;
}) {
  const Icon = item.icon;
  const isActive = item.label === activeSubItem;

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={`group flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-[14px] font-semibold transition duration-100 ease-linear ${
        isActive
          ? "bg-[#f9fafb] text-[#344054]"
          : "text-[#667085] hover:bg-[#f9fafb] hover:text-[#344054]"
      }`}
    >
      <Icon
        width={20}
        height={20}
        className={isActive ? "text-[#344054]" : "text-[#98a2b3] group-hover:text-[#667085]"}
      />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}
