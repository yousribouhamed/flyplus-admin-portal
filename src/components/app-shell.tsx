import type { ReactNode } from "react";
import Sidebar from "@/components/Sidebar";
import { Breadcrumbs } from "@/components/base/breadcrumbs";
import { getBreadcrumb, type ActiveSubItem, type Crumb } from "@/config/navigation";
import { Bell, ChevronDown, Globe } from "@/icons";

interface AppShellProps {
  activeSubItem: ActiveSubItem;
  breadcrumbs?: Crumb[];
  children: ReactNode;
}

function Topbar({
  activeSubItem,
  breadcrumbs,
}: {
  activeSubItem: ActiveSubItem;
  breadcrumbs?: Crumb[];
}) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#eaecf0] bg-white px-6">
      <Breadcrumbs items={breadcrumbs ?? getBreadcrumb(activeSubItem)} />

      <div className="flex items-center gap-1.5">
        <button className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[14px] font-medium text-[#344054] transition duration-100 ease-linear hover:bg-[#f9fafb]">
          <Globe width={18} height={18} className="text-[#667085]" />
          En
          <ChevronDown width={15} height={15} className="text-[#98a2b3]" />
        </button>

        <span className="mx-1 h-6 w-px bg-[#eaecf0]" />

        <button
          aria-label="Notifications"
          className="relative grid size-9 place-items-center rounded-lg text-[#667085] transition duration-100 ease-linear hover:bg-[#f9fafb] hover:text-[#344054]"
        >
          <Bell width={20} height={20} />
          <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-white bg-[#207ce1]" />
        </button>

        <button
          aria-label="Account"
          className="ml-1 rounded-full ring-2 ring-transparent transition duration-100 ease-linear hover:ring-[#eaecf0]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://i.pravatar.cc/80?img=45"
            alt="Yousri Bouhamed"
            className="size-9 rounded-full object-cover"
          />
        </button>
      </div>
    </header>
  );
}

export function AppShell({ activeSubItem, breadcrumbs, children }: AppShellProps) {
  return (
    <div className="flex h-screen min-h-screen w-full overflow-hidden bg-white">
      <Sidebar activeSubItem={activeSubItem} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar activeSubItem={activeSubItem} breadcrumbs={breadcrumbs} />
        <main className="flex-1 overflow-auto px-8 pt-8">{children}</main>
      </div>
    </div>
  );
}
