"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock3,
  CalendarIcon,
  Filter,
  Loader2,
  Pin,
  PinOff,
  RotateCcw,
  Search,
  UserCheck,
  X,
  XCircle,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import BookingsTable, { type BookingStatusFilter } from "@/components/BookingsTable";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/base/button";
import { Tabs } from "@/components/base/tabs";
import { LiveUpdateStatus } from "@/components/live-update-status";
import { Calendar as DateCalendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Menu,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { BOOKINGS } from "@/data";
import {
  createBookingRow,
  getNormalizedSearch,
  isRowInDateQuickFilter,
  type BookingRow,
  type DateFilterType,
  type DateQuickFilter,
  type PaymentStatus,
  type ServiceType,
} from "@/lib/booking-discovery";

type AdvancedFilters = {
  dateType: DateFilterType;
  dateQuick: DateQuickFilter;
  customFrom: string;
  customTo: string;
  statuses: Exclude<BookingStatusFilter, "all">[];
  airlines: string[];
  serviceTypes: ServiceType[];
  departureAirports: string[];
  arrivalAirports: string[];
  pickupCities: string[];
  dropoffCities: string[];
  paymentStatuses: PaymentStatus[];
};

type FilterChip = {
  key: string;
  label: string;
  onRemove: () => void;
};

const statusTabs: Array<{ id: BookingStatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "active", label: "Assigned" },
  { id: "delivery", label: "Pickup Started" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "failed", label: "Failed" },
];

const statusLabels: Record<BookingStatusFilter, string> = {
  all: "All",
  pending: "Pending",
  active: "Assigned",
  delivery: "Pickup Started",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
};

const paymentLabels: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

const dateQuickLabels: Record<DateQuickFilter, string> = {
  all: "Any date",
  today: "Today",
  tomorrow: "Tomorrow",
  last7: "Last 7 Days",
  last30: "Last 30 Days",
  custom: "Custom Range",
};

const dateTypeLabels: Record<DateFilterType, string> = {
  booking: "Booking Date",
  flight: "Flight Date",
  service: "Service Date",
};

const datePresets: Array<{ id: DateQuickFilter; label: string }> = [
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "last7", label: "Last 7 Days" },
  { id: "last30", label: "Last 30 Days" },
];

const bookingInsightColors: Record<
  BookingStatusFilter,
  { text: string; dot: string }
> = {
  all: { text: "#344054", dot: "#667085" },
  pending: { text: "#92400E", dot: "#f59e0b" },
  active: { text: "#1E40AF", dot: "#2563eb" },
  delivery: { text: "#115E59", dot: "#14b8a6" },
  completed: { text: "#166534", dot: "#22c55e" },
  cancelled: { text: "#991B1B", dot: "#ef4444" },
  failed: { text: "#991B1B", dot: "#b91c1c" },
};

const insightLabels: Record<BookingStatusFilter, string> = {
  all: "Total Bookings",
  pending: "Pending",
  active: "Assigned",
  delivery: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
};

const insightIcons: Record<BookingStatusFilter, LucideIcon> = {
  all: ClipboardList,
  pending: Clock3,
  active: UserCheck,
  delivery: Loader2,
  completed: CheckCircle2,
  cancelled: XCircle,
  failed: AlertCircle,
};

const defaultAdvancedFilters: AdvancedFilters = {
  dateType: "service",
  dateQuick: "all",
  customFrom: "",
  customTo: "",
  statuses: [],
  airlines: [],
  serviceTypes: [],
  departureAirports: [],
  arrivalAirports: [],
  pickupCities: [],
  dropoffCities: [],
  paymentStatuses: [],
};

function isDefaultAdvancedFilters(filters: AdvancedFilters) {
  return (
    filters.dateQuick === "all" &&
    !filters.customFrom &&
    !filters.customTo &&
    filters.statuses.length === 0 &&
    filters.airlines.length === 0 &&
    filters.serviceTypes.length === 0 &&
    filters.departureAirports.length === 0 &&
    filters.arrivalAirports.length === 0 &&
    filters.pickupCities.length === 0 &&
    filters.dropoffCities.length === 0 &&
    filters.paymentStatuses.length === 0
  );
}

function includesOrEmpty<T extends string>(values: T[], value: T) {
  return values.length === 0 || values.includes(value);
}

function uniqueSorted(values: string[]) {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
}

export default function Page() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<BookingStatusFilter>("all");
  const [selectedBookings, setSelectedBookings] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters>(defaultAdvancedFilters);
  const [draftFilters, setDraftFilters] = useState<AdvancedFilters>(defaultAdvancedFilters);
  const [insightsPinned, setInsightsPinned] = useState(true);
  const [insightsOpen, setInsightsOpen] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem("flyplus-insights-pinned") === "false") {
      setInsightsPinned(false);
    }
  }, []);

  function setInsightsPinnedPersisted(pinned: boolean) {
    setInsightsPinned(pinned);
    window.localStorage.setItem("flyplus-insights-pinned", String(pinned));
    if (pinned) setInsightsOpen(false);
  }

  const allRows = useMemo(() => BOOKINGS.map(createBookingRow), []);
  const optionSets = useMemo(
    () => ({
      airlines: uniqueSorted(allRows.map((row) => row.flight.airline)),
      serviceTypes: uniqueSorted(allRows.map((row) => row.serviceType)) as ServiceType[],
      departureAirports: uniqueSorted(allRows.map((row) => row.flight.departureAirport)),
      arrivalAirports: uniqueSorted(allRows.map((row) => row.flight.arrivalAirport)),
      pickupCities: uniqueSorted(allRows.map((row) => row.pickupCity)),
      dropoffCities: uniqueSorted(allRows.map((row) => row.dropoffCity)),
    }),
    [allRows],
  );

  const activeAdvancedFilterCount =
    (advancedFilters.dateQuick === "all" ? 0 : 1) +
    advancedFilters.statuses.length +
    advancedFilters.airlines.length +
    advancedFilters.serviceTypes.length +
    advancedFilters.departureAirports.length +
    advancedFilters.arrivalAirports.length +
    advancedFilters.pickupCities.length +
    advancedFilters.dropoffCities.length +
    advancedFilters.paymentStatuses.length;

  const filteredRows = useMemo(() => {
    const query = getNormalizedSearch(searchQuery);

    return allRows.filter((row) => {
      if (query && !row.searchText.includes(query)) return false;
      if (statusFilter !== "all") {
        if (statusFilter === "failed") return false;
        if (row.booking.status !== statusFilter) return false;
      }
      if (!isRowInDateQuickFilter(row, advancedFilters.dateType, advancedFilters.dateQuick)) return false;
      if (advancedFilters.dateQuick === "custom" && !isRowInCustomDateRange(row, advancedFilters)) return false;
      if (!includesOrEmpty(advancedFilters.statuses, row.booking.status)) return false;
      if (!includesOrEmpty(advancedFilters.airlines, row.flight.airline)) return false;
      if (!includesOrEmpty(advancedFilters.serviceTypes, row.serviceType)) return false;
      if (!includesOrEmpty(advancedFilters.departureAirports, row.flight.departureAirport)) return false;
      if (!includesOrEmpty(advancedFilters.arrivalAirports, row.flight.arrivalAirport)) return false;
      if (!includesOrEmpty(advancedFilters.pickupCities, row.pickupCity)) return false;
      if (!includesOrEmpty(advancedFilters.dropoffCities, row.dropoffCity)) return false;
      if (!includesOrEmpty(advancedFilters.paymentStatuses, row.paymentStatus)) return false;
      return true;
    });
  }, [advancedFilters, allRows, searchQuery, statusFilter]);

  const bookingCounts = {
    all: allRows.length,
    pending: allRows.filter((row) => row.booking.status === "pending").length,
    active: allRows.filter((row) => row.booking.status === "active").length,
    delivery: allRows.filter((row) => row.booking.status === "delivery").length,
    completed: allRows.filter((row) => row.booking.status === "completed").length,
    cancelled: allRows.filter((row) => row.booking.status === "cancelled").length,
    failed: 0,
  } satisfies Record<BookingStatusFilter, number>;

  const insightCards: BookingStatusFilter[] = [
    "all",
    "pending",
    "active",
    "delivery",
    "completed",
    "cancelled",
    "failed",
  ];

  const quickStats = [
    { label: "Today's Bookings", value: "18", detail: "+4 since 9 AM" },
    { label: "Upcoming Pickups", value: "12", detail: "Next 6 hours" },
    { label: "Active Services", value: "9", detail: "Across all airports" },
    { label: "Completed Today", value: "24", detail: "96% on time" },
  ];

  function openFilters() {
    setDraftFilters(advancedFilters);
    setFilterDrawerOpen(true);
  }

  function resetAllFilters() {
    setStatusFilter("all");
    setSearchQuery("");
    setAdvancedFilters(defaultAdvancedFilters);
    setDraftFilters(defaultAdvancedFilters);
  }

  const activeChips = getActiveFilterChips({
    searchQuery,
    statusFilter,
    advancedFilters,
    setSearchQuery,
    setStatusFilter,
    setAdvancedFilters,
  });

  return (
    <AppShell activeSubItem="Customer Booking">
      <div
        className="flex flex-wrap items-center justify-between gap-3"
        style={{ fontFamily: "var(--font-ui)" }}
      >
        <label className="flex h-11 w-full max-w-[560px] items-center gap-2 rounded-lg bg-white px-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset focus-within:ring-2 focus-within:ring-[#1570ef]/25">
          <Search width={18} height={18} className="text-[#98a2b3]" aria-hidden="true" />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search booking, customer, flight, airport, city..."
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
          />
        </label>
        <div className="flex items-center gap-2.5">
          <LiveUpdateStatus label="Booking list" />
          <Button color="secondary">
            {selectedBookings > 0 ? `Export (${selectedBookings})` : "Export"}
          </Button>
        </div>
      </div>

      {insightsPinned && (
        <section
          className="mt-5 rounded-xl border border-[#eaecf0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
          style={{ fontFamily: "var(--font-ui)" }}
        >
          <BookingInsightsPanel
            variant="pinned"
            insightCards={insightCards}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            bookingCounts={bookingCounts}
            quickStats={quickStats}
            onViewAnalytics={() => router.push("/customer-booking/analytics")}
            onTogglePinned={() => setInsightsPinnedPersisted(false)}
          />
        </section>
      )}

      {!insightsPinned && (
        <div className="mt-3 border-t border-[#eaecf0] pt-3" style={{ fontFamily: "var(--font-ui)" }}>
          <InsightsTabToggle
            open={insightsOpen}
            total={bookingCounts.all}
            onClick={() => setInsightsOpen((current) => !current)}
          />
        </div>
      )}

      {!insightsPinned && (
        <div
          className={`grid transition-all duration-200 ease-out ${
            insightsOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <section
              className="rounded-xl border border-[#eaecf0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
              style={{ fontFamily: "var(--font-ui)" }}
            >
              <BookingInsightsPanel
                variant="expanded"
                insightCards={insightCards}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                bookingCounts={bookingCounts}
                quickStats={quickStats}
                onViewAnalytics={() => router.push("/customer-booking/analytics")}
                onTogglePinned={() => setInsightsPinnedPersisted(true)}
              />
            </section>
          </div>
        </div>
      )}

      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] pt-3"
        style={{ fontFamily: "var(--font-ui)" }}
      >
        <Tabs
          selectedKey={statusFilter}
          onSelectionChange={(key) => setStatusFilter(key as BookingStatusFilter)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter customer bookings by status"
            className="w-fit self-start"
          >
            {statusTabs.map((tab) => (
              <Tabs.Item key={tab.id} id={tab.id}>
                {tab.label}
              </Tabs.Item>
            ))}
          </Tabs.List>
        </Tabs>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button color="secondary" iconLeading={Filter} onClick={openFilters}>
            Filters{activeAdvancedFilterCount > 0 ? ` (${activeAdvancedFilterCount})` : ""}
          </Button>
          {activeChips.length > 0 && (
            <Button color="secondary" iconLeading={RotateCcw} onClick={resetAllFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {activeChips.length > 0 && (
        <AppliedFiltersSummary chips={activeChips} onClear={resetAllFilters} />
      )}

      <div className="mt-4">
        <BookingsTable rows={filteredRows} onSelectedCountChange={setSelectedBookings} />
      </div>

      <AdvancedFiltersDrawer
        open={filterDrawerOpen}
        onOpenChange={setFilterDrawerOpen}
        filters={draftFilters}
        setFilters={setDraftFilters}
        optionSets={optionSets}
        onApply={() => {
          setAdvancedFilters(draftFilters);
          setFilterDrawerOpen(false);
        }}
        onReset={() => {
          setDraftFilters(defaultAdvancedFilters);
          setAdvancedFilters(defaultAdvancedFilters);
        }}
      />
    </AppShell>
  );
}

function InsightsTabToggle({
  open,
  total,
  onClick,
}: {
  open: boolean;
  total: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-[13px] font-semibold ring-1 ring-inset transition duration-100 ease-linear ${
        open
          ? "bg-[#eff8ff] text-[#175cd3] ring-[#b2ddff]"
          : "bg-white text-[#344054] ring-[#d0d5dd] hover:bg-[#f9fafb]"
      }`}
    >
      <BarChart3 size={15} className={open ? "text-[#175cd3]" : "text-[#667085]"} aria-hidden="true" />
      Insights
      <span
        className={`rounded-full px-1.5 text-[11px] font-semibold ${
          open ? "bg-[#d1e9ff] text-[#175cd3]" : "bg-[#eaecf0] text-[#475467]"
        }`}
      >
        {total}
      </span>
      <ChevronDown
        size={15}
        className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        aria-hidden="true"
      />
    </button>
  );
}

function BookingInsightsPanel({
  variant,
  insightCards,
  statusFilter,
  setStatusFilter,
  bookingCounts,
  quickStats,
  onViewAnalytics,
  onTogglePinned,
}: {
  variant: "pinned" | "expanded";
  insightCards: BookingStatusFilter[];
  statusFilter: BookingStatusFilter;
  setStatusFilter: (value: BookingStatusFilter) => void;
  bookingCounts: Record<BookingStatusFilter, number>;
  quickStats: Array<{ label: string; value: string; detail: string }>;
  onViewAnalytics: () => void;
  onTogglePinned: () => void;
}) {
  const pinned = variant === "pinned";

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold text-[#101828]">Booking Insights</h2>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Operational summary for booking volume, status movement, and near-term service workload.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePinned}
            title={pinned ? "Move insights into a tab to free up space" : "Pin insights to the top of the page"}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold text-[#475467] transition duration-100 ease-linear hover:bg-[#f2f4f7]"
          >
            {pinned ? <PinOff size={15} aria-hidden="true" /> : <Pin size={15} aria-hidden="true" />}
            {pinned ? "Move to tab" : "Pin to top"}
          </button>
          <Button color="secondary" onClick={onViewAnalytics}>
            View Analytics
          </Button>
        </div>
      </div>

      <div className="mt-4 grid overflow-hidden rounded-xl border border-[#d5dde2] sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {insightCards.map((status) => {
          const colors = bookingInsightColors[status];
          const active = statusFilter === status;
          const Icon = insightIcons[status];

          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[88px] border-0 border-r border-b border-[#d5dde2] p-3 text-left transition duration-100 ease-linear last:border-r-0 hover:bg-[#f8fafc] sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(4n)]:border-r-0 xl:border-b-0 xl:[&:nth-child(2n)]:border-r xl:[&:nth-child(4n)]:border-r xl:last:border-r-0 ${
                active ? "bg-[#f3f4f6]" : "bg-white"
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon size={16} strokeWidth={2} style={{ color: colors.dot }} aria-hidden="true" />
                <span className="text-[14px] font-semibold" style={{ color: colors.text }}>
                  {insightLabels[status]}
                </span>
              </div>
              <p className="mt-3 text-[20px] font-semibold leading-none text-[#101828]">
                {bookingCounts[status]}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-2.5 border-t border-[#eaecf0] pt-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickStats.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-[#f8fafc] px-3 py-2.5 ring-1 ring-[#eaecf0] ring-inset">
            <p className="text-[12px] font-semibold text-[#667085]">{stat.label}</p>
            <p className="mt-1 text-[18px] font-semibold leading-tight text-[#101828]">{stat.value}</p>
            <p className="mt-1 truncate text-[12px] font-medium text-[#859bab]">{stat.detail}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function getActiveFilterChips({
  searchQuery,
  statusFilter,
  advancedFilters,
  setSearchQuery,
  setStatusFilter,
  setAdvancedFilters,
}: {
  searchQuery: string;
  statusFilter: BookingStatusFilter;
  advancedFilters: AdvancedFilters;
  setSearchQuery: (value: string) => void;
  setStatusFilter: (value: BookingStatusFilter) => void;
  setAdvancedFilters: React.Dispatch<React.SetStateAction<AdvancedFilters>>;
}) {
  const chips: FilterChip[] = [];
  const trimmedSearch = searchQuery.trim();
  if (trimmedSearch) {
    chips.push({ key: "search", label: `Search: ${trimmedSearch}`, onRemove: () => setSearchQuery("") });
  }
  if (statusFilter !== "all") {
    chips.push({ key: "status-tab", label: `Status: ${statusLabels[statusFilter]}`, onRemove: () => setStatusFilter("all") });
  }
  if (advancedFilters.dateQuick !== "all") {
    chips.push({
      key: "date",
      label:
        advancedFilters.dateQuick === "custom" && (advancedFilters.customFrom || advancedFilters.customTo)
          ? `${dateTypeLabels[advancedFilters.dateType]}: ${advancedFilters.customFrom || "Start"} - ${advancedFilters.customTo || "End"}`
          : `${dateTypeLabels[advancedFilters.dateType]}: ${dateQuickLabels[advancedFilters.dateQuick]}`,
      onRemove: () => setAdvancedFilters((current) => ({ ...current, dateQuick: "all" })),
    });
  }
  addMultiChips(chips, "Advanced status", advancedFilters.statuses, statusLabels, (value) =>
    setAdvancedFilters((current) => ({
      ...current,
      statuses: current.statuses.filter((item) => item !== value),
    })),
  );
  addMultiChips(chips, "Airline", advancedFilters.airlines, undefined, (value) =>
    setAdvancedFilters((current) => ({
      ...current,
      airlines: current.airlines.filter((item) => item !== value),
    })),
  );
  addMultiChips(chips, "Service", advancedFilters.serviceTypes, undefined, (value) =>
    setAdvancedFilters((current) => ({
      ...current,
      serviceTypes: current.serviceTypes.filter((item) => item !== value),
    })),
  );
  addMultiChips(chips, "Departure Airport", advancedFilters.departureAirports, undefined, (value) =>
    setAdvancedFilters((current) => ({
      ...current,
      departureAirports: current.departureAirports.filter((item) => item !== value),
    })),
  );
  addMultiChips(chips, "Arrival Airport", advancedFilters.arrivalAirports, undefined, (value) =>
    setAdvancedFilters((current) => ({
      ...current,
      arrivalAirports: current.arrivalAirports.filter((item) => item !== value),
    })),
  );
  addMultiChips(chips, "Pickup City", advancedFilters.pickupCities, undefined, (value) =>
    setAdvancedFilters((current) => ({
      ...current,
      pickupCities: current.pickupCities.filter((item) => item !== value),
    })),
  );
  addMultiChips(chips, "Drop-off City", advancedFilters.dropoffCities, undefined, (value) =>
    setAdvancedFilters((current) => ({
      ...current,
      dropoffCities: current.dropoffCities.filter((item) => item !== value),
    })),
  );
  addMultiChips(chips, "Payment", advancedFilters.paymentStatuses, paymentLabels, (value) =>
    setAdvancedFilters((current) => ({
      ...current,
      paymentStatuses: current.paymentStatuses.filter((item) => item !== value),
    })),
  );
  return chips;
}

function addMultiChips<T extends string>(
  chips: FilterChip[],
  label: string,
  values: T[],
  labels: Partial<Record<T, string>> | undefined,
  onRemove: (value: T) => void,
) {
  values.forEach((value) => {
    chips.push({
      key: `${label}-${value}`,
      label: `${label}: ${labels?.[value] ?? value}`,
      onRemove: () => onRemove(value),
    });
  });
}

function isRowInCustomDateRange(row: BookingRow, filters: AdvancedFilters) {
  const source =
    filters.dateType === "booking"
      ? row.bookingTimestamp
      : filters.dateType === "flight"
        ? row.flightTimestamp
        : row.serviceTimestamp;
  if (!source) return false;

  const value = new Date(source);
  value.setHours(0, 0, 0, 0);
  const from = filters.customFrom ? new Date(filters.customFrom) : null;
  const to = filters.customTo ? new Date(filters.customTo) : null;
  from?.setHours(0, 0, 0, 0);
  to?.setHours(23, 59, 59, 999);

  if (from && value < from) return false;
  if (to && value > to) return false;
  return true;
}

function AppliedFilterChip({ chip }: { chip: FilterChip }) {
  return (
    <button
      type="button"
      onClick={chip.onRemove}
      aria-label={`Remove ${chip.label} filter`}
      title={chip.label}
      className="inline-flex h-8 max-w-[320px] items-center gap-1.5 rounded-full border border-border bg-background px-3 text-[13px] font-semibold text-foreground transition duration-100 ease-linear hover:bg-muted"
    >
      <span className="truncate">{chip.label}</span>
      <X size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}

function AppliedFiltersSummary({ chips, onClear }: { chips: FilterChip[]; onClear: () => void }) {
  const visibleChips = chips.slice(0, 2);
  const hiddenCount = chips.length - visibleChips.length;

  return (
    <div
      className="mt-3 flex min-h-9 min-w-0 items-center gap-2 overflow-hidden"
      style={{ fontFamily: "var(--font-ui)" }}
    >
      <span className="shrink-0 text-[13px] font-semibold text-muted-foreground">
        Applied ({chips.length})
      </span>
      <div className="flex min-w-0 items-center gap-2 overflow-hidden">
        {visibleChips.map((chip) => (
          <AppliedFilterChip key={chip.key} chip={chip} />
        ))}
      </div>
      {hiddenCount > 0 && (
        <Popover>
          <PopoverTrigger className="h-8 shrink-0 rounded-lg border border-border bg-background px-2.5 text-[13px] font-semibold text-foreground transition duration-100 ease-linear hover:bg-muted">
            +{hiddenCount} more
          </PopoverTrigger>
          <PopoverPopup align="start" sideOffset={6} className="w-[min(480px,calc(100vw-32px))]">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <p className="text-[14px] font-semibold text-foreground">Applied filters</p>
              <button
                type="button"
                onClick={onClear}
                className="text-[13px] font-semibold text-muted-foreground transition duration-100 ease-linear hover:text-foreground"
              >
                Clear all
              </button>
            </div>
            <div className="mt-3 flex max-h-[248px] flex-wrap content-start gap-2 overflow-y-auto">
              {chips.map((chip) => (
                <AppliedFilterChip key={chip.key} chip={chip} />
              ))}
            </div>
          </PopoverPopup>
        </Popover>
      )}
    </div>
  );
}

function AdvancedFiltersDrawer({
  open,
  onOpenChange,
  filters,
  setFilters,
  optionSets,
  onApply,
  onReset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: AdvancedFilters;
  setFilters: React.Dispatch<React.SetStateAction<AdvancedFilters>>;
  optionSets: {
    airlines: string[];
    serviceTypes: ServiceType[];
    departureAirports: string[];
    arrivalAirports: string[];
    pickupCities: string[];
    dropoffCities: string[];
  };
  onApply: () => void;
  onReset: () => void;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup className="max-w-[620px] overflow-hidden bg-white" position="right">
        <DrawerHeader className="border-b border-[#eaecf0]">
          <DrawerTitle>Advanced filters</DrawerTitle>
          <DrawerDescription>
            Refine booking discovery by date, status, service, airline, location, and payment state.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerPanel className="space-y-3 bg-[#f8fafc] p-4 pb-24">
          <FilterSection title="Date" defaultOpen>
            <div className="grid gap-3">
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(dateTypeLabels) as DateFilterType[]).map((type) => (
                  <DateFilterPicker
                    key={type}
                    type={type}
                    filters={filters}
                    setFilters={setFilters}
                  />
                ))}
              </div>
            </div>
          </FilterSection>

          <FilterSection title="Filters" defaultOpen variant="plain">
            <div className="grid gap-3 sm:grid-cols-2">
              <MultiSelectDropdown
                label="Pickup City"
                selected={filters.pickupCities}
                groups={[
                  {
                    values: optionSets.pickupCities,
                    selected: filters.pickupCities,
                    onToggle: (value) => toggleArrayFilter(setFilters, "pickupCities", value),
                  },
                ]}
              />
              <MultiSelectDropdown
                label="Drop-off City"
                selected={filters.dropoffCities}
                groups={[
                  {
                    values: optionSets.dropoffCities,
                    selected: filters.dropoffCities,
                    onToggle: (value) => toggleArrayFilter(setFilters, "dropoffCities", value),
                  },
                ]}
              />
              <MultiSelectDropdown
                label="Airline"
                selected={filters.airlines}
                groups={[
                  {
                    values: optionSets.airlines,
                    selected: filters.airlines,
                    onToggle: (value) => toggleArrayFilter(setFilters, "airlines", value),
                  },
                ]}
              />
              <MultiSelectDropdown
                label="Payment Status"
                selected={filters.paymentStatuses}
                groups={[
                  {
                    values: Object.keys(paymentLabels) as PaymentStatus[],
                    selected: filters.paymentStatuses,
                    labels: paymentLabels,
                    onToggle: (value) => toggleArrayFilter(setFilters, "paymentStatuses", value),
                  },
                ]}
              />
              <MultiSelectDropdown
                label="Airport"
                className="sm:col-span-2"
                selected={[...filters.departureAirports, ...filters.arrivalAirports]}
                groups={[
                  {
                    label: "Departure Airport",
                    values: optionSets.departureAirports,
                    selected: filters.departureAirports,
                    onToggle: (value) => toggleArrayFilter(setFilters, "departureAirports", value),
                  },
                  {
                    label: "Arrival Airport",
                    values: optionSets.arrivalAirports,
                    selected: filters.arrivalAirports,
                    onToggle: (value) => toggleArrayFilter(setFilters, "arrivalAirports", value),
                  },
                ]}
              />
              <InlineButtonGroup
                label="Booking Status"
                className="sm:col-span-2 border-t border-[#eaecf0] pt-3"
                values={statusTabs
                  .filter((item) => item.id !== "all")
                  .map((item) => item.id as Exclude<BookingStatusFilter, "all">)}
                selected={filters.statuses}
                labels={statusLabels}
                onToggle={(value) => toggleArrayFilter(setFilters, "statuses", value)}
              />
              <InlineButtonGroup
                label="Service Type"
                className="sm:col-span-2"
                values={optionSets.serviceTypes}
                selected={filters.serviceTypes}
                onToggle={(value) => toggleArrayFilter(setFilters, "serviceTypes", value)}
              />
            </div>
          </FilterSection>
        </DrawerPanel>
        <DrawerFooter className="sticky bottom-0 bg-white">
          <Button color="secondary" onClick={onReset} disabled={isDefaultAdvancedFilters(filters)}>
            Reset Filters
          </Button>
          <DrawerClose render={<Button color="primary" onClick={onApply}>Apply Filters</Button>} />
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}

type FilterArrayKey =
  | "statuses"
  | "airlines"
  | "serviceTypes"
  | "departureAirports"
  | "arrivalAirports"
  | "pickupCities"
  | "dropoffCities"
  | "paymentStatuses";

function toggleArrayFilter(
  setFilters: React.Dispatch<React.SetStateAction<AdvancedFilters>>,
  key: FilterArrayKey,
  value: string,
) {
  setFilters((current) => {
    const values = current[key] as string[];
    return {
      ...current,
      [key]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value],
    };
  });
}

function FilterSection({
  title,
  defaultOpen = false,
  variant = "card",
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  variant?: "card" | "plain";
  children: ReactNode;
}) {
  return (
    <details
      className={
        variant === "card" ? "rounded-xl border border-[#eaecf0] bg-white p-3" : ""
      }
      open={defaultOpen}
    >
      <summary className="cursor-pointer list-none text-[14px] font-semibold text-[#101828] marker:hidden">
        {title}
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

function DateFilterPicker({
  type,
  filters,
  setFilters,
}: {
  type: DateFilterType;
  filters: AdvancedFilters;
  setFilters: React.Dispatch<React.SetStateAction<AdvancedFilters>>;
}) {
  const today = new Date();
  const showPresets = type === "booking";
  const isActive = filters.dateType === type;
  const selectedDate = isActive && filters.customFrom ? new Date(`${filters.customFrom}T00:00:00`) : undefined;
  const [month, setMonth] = useState(selectedDate ?? today);

  function setPreset(preset: DateQuickFilter) {
    setFilters((current) => ({
      ...current,
      dateType: type,
      dateQuick: preset,
      customFrom: "",
      customTo: "",
    }));
    if (preset === "today") setMonth(today);
    if (preset === "tomorrow") setMonth(addDays(today, 1));
  }

  function setCalendarDate(date: Date | undefined) {
    if (!date) return;
    const iso = toDateInputValue(date);
    setFilters((current) => ({
      ...current,
      dateType: type,
      dateQuick: "custom",
      customFrom: iso,
      customTo: iso,
    }));
    setMonth(date);
  }

  return (
    <Popover>
      <PopoverTrigger
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-[13px] font-semibold ring-1 ring-inset transition duration-100 ease-linear ${
          isActive && filters.dateQuick !== "all"
            ? "bg-[#eff8ff] text-[#175cd3] ring-[#b2ddff]"
            : "bg-white text-[#667085] ring-[#d0d5dd] hover:bg-[#f9fafb]"
        }`}
      >
        <span className="min-w-0 truncate">
          {isActive && filters.dateQuick !== "all" ? getDateFilterLabel(filters) : dateTypeLabels[type]}
        </span>
        <CalendarIcon size={16} className="shrink-0 text-[#98a2b3]" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverPopup align="start" sideOffset={6} className="w-auto">
        <div className="flex max-sm:flex-col">
          {showPresets && (
            <div className="relative py-1 ps-1 max-sm:order-1 max-sm:border-t sm:border-e sm:pe-3">
              <p className="px-2 py-1.5 text-[11px] font-semibold tracking-wide text-[#667085] uppercase">
                {dateTypeLabels[type]}
              </p>
              <div className="flex h-full min-w-[130px] flex-col gap-1">
                <PresetButton selected={isActive && filters.dateQuick === "all"} onClick={() => setPreset("all")}>
                  Any date
                </PresetButton>
                {datePresets.map((preset) => (
                  <PresetButton
                    key={preset.id}
                    selected={isActive && filters.dateQuick === preset.id}
                    onClick={() => setPreset(preset.id)}
                  >
                    {preset.label}
                  </PresetButton>
                ))}
              </div>
            </div>
          )}
          <DateCalendar
            className={showPresets ? "max-sm:pb-3 sm:ps-2" : ""}
            mode="single"
            month={month}
            onMonthChange={setMonth}
            onSelect={setCalendarDate}
            selected={selectedDate}
          />
        </div>
      </PopoverPopup>
    </Popover>
  );
}

function PresetButton({
  selected,
  children,
  onClick,
}: {
  selected: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-8 w-full items-center justify-start rounded-md px-2 text-[13px] font-semibold transition duration-100 ease-linear ${
        selected ? "bg-[#eff8ff] text-[#175cd3]" : "text-[#344054] hover:bg-[#f9fafb]"
      }`}
    >
      {children}
    </button>
  );
}

function getDateFilterLabel(filters: AdvancedFilters) {
  if (filters.dateQuick === "custom" && filters.customFrom) {
    if (filters.customFrom === filters.customTo || !filters.customTo) {
      return formatDateLabel(filters.customFrom);
    }
    return `${formatDateLabel(filters.customFrom)} - ${formatDateLabel(filters.customTo)}`;
  }
  return dateQuickLabels[filters.dateQuick];
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateLabel(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function MultiSelectDropdown<T extends string>({
  label,
  selected,
  groups,
  className = "",
}: {
  label: string;
  selected: T[];
  groups: Array<{
    label?: string;
    values: T[];
    selected: T[];
    labels?: Partial<Record<T, string>>;
    onToggle: (value: T) => void;
  }>;
  className?: string;
}) {
  const [optionSearch, setOptionSearch] = useState("");
  const normalizedSearch = optionSearch.trim().toLowerCase();
  const filteredGroups = groups.map((group) => ({
    ...group,
    values: group.values.filter((value) => {
      const label = group.labels?.[value] ?? value;
      return label.toLowerCase().includes(normalizedSearch);
    }),
  }));
  const hasMatches = filteredGroups.some((group) => group.values.length > 0);
  const selectedLabel =
    selected.length === 0
      ? "All"
      : selected.length === 1
        ? groups.find((group) => group.selected.includes(selected[0]))?.labels?.[selected[0]] ?? selected[0]
        : `${selected.length} selected`;

  return (
    <div className={`grid gap-1.5 ${className}`}>
      <span className="text-[12px] font-semibold text-[#667085]">{label}</span>
      <Menu>
        <MenuTrigger
          className="flex h-10 w-full items-center justify-between gap-2 rounded-lg bg-white px-3 text-left text-[13px] font-semibold text-[#344054] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
        >
          <span className="min-w-0 truncate">{selectedLabel}</span>
          <ChevronDown size={16} className="shrink-0 text-[#98a2b3]" aria-hidden="true" />
        </MenuTrigger>
        <MenuPopup
          align="start"
          sideOffset={6}
          className="w-[var(--anchor-width)] min-w-[260px] max-w-[360px]"
        >
          <div className="sticky top-0 z-10 bg-popover p-1">
            <label className="flex h-9 items-center gap-2 rounded-md border border-[#d0d5dd] bg-white px-2.5">
              <Search size={15} className="shrink-0 text-[#98a2b3]" aria-hidden="true" />
              <input
                value={optionSearch}
                onChange={(event) => setOptionSearch(event.target.value)}
                onKeyDown={(event) => event.stopPropagation()}
                placeholder={`Search ${label.toLowerCase()}`}
                className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-[#344054] outline-none placeholder:text-[#98a2b3]"
              />
            </label>
          </div>
          {filteredGroups.map((group, groupIndex) => (
            <div key={group.label ?? `group-${groupIndex}`}>
              {group.label && (
                <p className="px-2 py-1.5 text-[11px] font-semibold tracking-wide text-[#667085] uppercase">
                  {group.label}
                </p>
              )}
              {group.values.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={(event) => {
                    event.preventDefault();
                    group.onToggle(value);
                  }}
                  className="flex min-h-8 w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-[13px] font-medium text-[#344054] transition duration-100 ease-linear hover:bg-[#f9fafb]"
                >
                  <Checkbox
                    aria-label={`${group.selected.includes(value) ? "Remove" : "Select"} ${group.labels?.[value] ?? value}`}
                    checked={group.selected.includes(value)}
                    onCheckedChange={() => group.onToggle(value)}
                    className="border-[#d0d5dd] data-checked:border-[#1570ef] data-checked:bg-[#1570ef]"
                  />
                  <span className="truncate">{group.labels?.[value] ?? value}</span>
                </button>
              ))}
              {groupIndex < groups.length - 1 && <MenuSeparator />}
            </div>
          ))}
          {!hasMatches && (
            <div className="px-2 py-6 text-center text-[13px] font-medium text-[#667085]">
              No options found.
            </div>
          )}
        </MenuPopup>
      </Menu>
    </div>
  );
}

function InlineButtonGroup<T extends string>({
  label,
  className,
  values,
  selected,
  labels,
  onToggle,
}: {
  label: string;
  className?: string;
  values: T[];
  selected: T[];
  labels?: Partial<Record<T, string>>;
  onToggle: (value: T) => void;
}) {
  const isSingleOption = values.length === 1;

  return (
    <div className={`grid gap-1.5 ${className ?? ""}`}>
      <span className="text-[12px] font-semibold text-[#667085]">{label}</span>
      <div
        className={`grid content-start items-start grid-cols-1 gap-2 ${
          isSingleOption ? "" : "sm:grid-cols-3"
        }`}
      >
        {values.map((value) => {
          const isSelected = selected.includes(value);
          const optionLabel = labels?.[value] ?? value;

          return (
            <button
              key={value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(value)}
              className={`flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[13px] font-semibold transition duration-100 ease-linear ${
                isSelected
                  ? "bg-[#eff8ff] text-[#175cd3] ring-1 ring-[#b2ddff] ring-inset"
                  : "bg-white text-[#344054] ring-1 ring-[#d0d5dd] ring-inset hover:bg-[#f9fafb]"
              }`}
            >
              <Checkbox
                aria-label={`${isSelected ? "Remove" : "Select"} ${optionLabel}`}
                checked={isSelected}
                tabIndex={-1}
                className="pointer-events-none border-[#d0d5dd] data-checked:border-[#1570ef] data-checked:bg-[#1570ef]"
              />
              <span className="min-w-0 truncate">{optionLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
