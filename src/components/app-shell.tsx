import type { ReactNode } from "react";
import { LogOut, UserRound } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { Breadcrumbs } from "@/components/base/breadcrumbs";
import {
  Menu,
  MenuItem,
  MenuLinkItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { getBreadcrumb, type ActiveSubItem, type Crumb } from "@/config/navigation";
import { Bell, ChevronDown, Globe } from "@/icons";
import { FlashMessage } from "@/components/flash-message";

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

        <Menu>
          <MenuTrigger
            aria-label="Open account menu"
            className="ml-1 rounded-full outline-none ring-2 ring-transparent transition duration-100 ease-linear hover:ring-[#eaecf0] focus-visible:ring-[#207ce1]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://i.pravatar.cc/80?img=45"
              alt="Yousri Bouhamed"
              className="size-9 rounded-full object-cover"
            />
          </MenuTrigger>
          <MenuPopup align="end" sideOffset={8} className="w-[288px] p-0">
            <div className="flex items-center gap-3 px-3 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://i.pravatar.cc/80?img=45"
                alt=""
                className="size-11 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-primary">Yousri Bouhamed</p>
                <p className="truncate text-[14px] text-tertiary">yybouhamed@gmail.com</p>
              </div>
            </div>
            <MenuSeparator className="mx-0 my-0" />
            <div className="p-1.5">
              <MenuLinkItem href="/profile" className="min-h-10 gap-3 px-2.5 text-[14px] font-medium">
                <UserRound aria-hidden="true" className="size-4 text-secondary" />
                My Profile
              </MenuLinkItem>
            </div>
            <MenuSeparator className="mx-0 my-0" />
            <div className="p-1.5">
              <MenuItem variant="destructive" className="min-h-10 gap-3 px-2.5 text-[14px] font-medium">
                <LogOut aria-hidden="true" className="size-4" />
                Log out
              </MenuItem>
            </div>
          </MenuPopup>
        </Menu>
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
        <main className="flex-1 overflow-auto px-8 pt-8">
          <FlashMessage />
          {children}
        </main>
      </div>
    </div>
  );
}
