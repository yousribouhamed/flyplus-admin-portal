"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal";
import { USERS, type UserStatus } from "@/data";
import { TablePagination } from "@/components/table-pagination";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";
import { useDeletedIds } from "@/hooks/use-deleted-ids";

const COLS =
  "grid-cols-[minmax(140px,0.9fr)_minmax(180px,1.1fr)_minmax(160px,1fr)_minmax(150px,0.9fr)_minmax(140px,0.85fr)_minmax(160px,1fr)_minmax(90px,0.5fr)]";

const columns = ["ID", "Agent Name", "Contact Details", "Nationality", "Status", "Roles", "Actions"];

type TabKey = "all" | "active" | "inactive";

function UserStatusBadge({ status }: { status: UserStatus }) {
  if (status === "active") {
    return <StatusBadge tone="On Track">Active</StatusBadge>;
  }
  return <StatusBadge tone="Critical">Inactive</StatusBadge>;
}

export function UsersBoard() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [allUsers, setAllUsers] = useState(USERS);
  const deletedRows = useDeletedIds("user");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const users = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allUsers.filter((u) => !deletedRows.has(u.name)).filter((u) => (tab === "all" ? true : u.status === tab)).filter(
      (u) =>
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.contact.toLowerCase().includes(q) ||
        u.nationality.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [allUsers, deletedRows, tab, query]);

  return (
    <div className="flex flex-col gap-5" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-11 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={18} height={18} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or role"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
          />
        </div>
        <Button iconLeading={Plus} onClick={() => router.push("/users/add")}>Add User</Button>
      </div>

      {/* Tabs + role filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          selectedKey={tab}
          onSelectionChange={(key) => setTab(key as TabKey)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter users by status"
            className="w-fit self-start"
          >
            <Tabs.Item id="all">All</Tabs.Item>
            <Tabs.Item id="active">Active</Tabs.Item>
            <Tabs.Item id="inactive">Inactive</Tabs.Item>
          </Tabs.List>
        </Tabs>

        <button className="flex h-10 w-full items-center justify-between gap-2 rounded-lg bg-white px-3.5 text-[14px] font-medium text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] sm:w-[220px]">
          <span>Role</span>
          <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
        </button>
      </div>

      {/* Table */}
      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <div className="min-w-[1040px]">
            <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
              {columns.map((label) => (
                <HeaderCell key={label}>
                  <span>{label}</span>
                  <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                </HeaderCell>
              ))}
            </div>

            <div className="rounded-xl">
              {users.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No users match your filters.
                </div>
              ) : (
                users.map((user, index) => (
                  <div
                    key={index}
                    className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== users.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell className="text-[#475467]">{user.type}</Cell>
                    <Cell className="font-semibold">{user.name}</Cell>
                    <Cell className="text-[#475467]">{user.contact}</Cell>
                    <Cell className="text-[#475467]">{user.nationality}</Cell>
                    <Cell>
                      <UserStatusBadge status={user.status} />
                    </Cell>
                    <Cell>{user.role}</Cell>
                    <Cell>
                      <TableActionsMenu
                        label={user.name}
                        viewHref={`/users/${encodeURIComponent(user.name)}`}
                        onEdit={() => router.push(`/users/${encodeURIComponent(user.name)}/edit`)}
                        onDelete={() => setDeleteTarget(user.name)}
                      />
                    </Cell>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <TablePagination total={users.length} itemLabel="users" />
      </div>
      <DeleteConfirmationModal title="User" label={deleteTarget ?? ""} open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }} onDelete={() => { setAllUsers((current) => current.filter((user) => user.name !== deleteTarget)); setDeleteTarget(null); }} />
    </div>
  );
}

function HeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">
      {children}
    </div>
  );
}

function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}
    >
      {children}
    </div>
  );
}
