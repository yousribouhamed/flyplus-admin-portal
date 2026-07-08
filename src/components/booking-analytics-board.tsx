import { Calendar, ChevronDown } from "@/icons";

const yTicks = ["1.0", "0.9", "0.8", "0.7", "0.6", "0.5", "0.4", "0.3", "0.2", "0.1", "0"];

const bookingTypeSeries = [
  { label: "Door to door", color: "#050505" },
  { label: "Door to airport", color: "#2f9fa8" },
  { label: "Airport to door", color: "#ff7a3d" },
];

const bookingTypeData = [
  [0.16, 0.43, 0.28],
  [0.59, 0.8, 0.07],
  [0.16, 0.18, 0.28],
  [0.77, 0.07, 0.48],
  [0.16, 0.18, 0.28],
  [0.16, 0.43, 0.28],
];

const bookingStatusSeries = [
  { label: "Completed", color: "#32d846" },
  { label: "Pending", color: "#ffad0a" },
  { label: "Failed", color: "#bd1e37" },
];

const bookingStatusData = [
  [0.43, 0.28, 0.16],
  [0.8, 0.07, 0.59],
  [0.17, 0.28, 0.16],
  [0.07, 0.48, 0.77],
  [0.17, 0.28, 0.16],
  [0.43, 0.28, 0.16],
];

function FilterButton({
  children,
  icon = "chevron",
}: {
  children: string;
  icon?: "chevron" | "calendar";
}) {
  const Icon = icon === "calendar" ? Calendar : ChevronDown;

  return (
    <button className="flex h-10 min-w-[180px] items-center justify-between gap-3 rounded-lg bg-white px-3.5 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
      <span className="truncate">{children}</span>
      <Icon width={17} height={17} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function Legend({ items }: { items: Array<{ label: string; color: string }> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2.5 text-[14px] font-semibold text-[#101828]">
          <span className="h-3.5 w-7 rounded-[2px]" style={{ backgroundColor: item.color }} />
          {item.label}
        </div>
      ))}
    </div>
  );
}

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-[#d5dde2] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${className}`}
      style={{ fontFamily: "var(--font-ui)" }}
    >
      {children}
    </section>
  );
}

function AxisLabels() {
  return (
    <div className="grid h-full w-9 shrink-0 grid-rows-11 text-[12px] font-medium leading-none text-[#207ce1]">
      {yTicks.map((tick) => (
        <span key={tick}>{tick}</span>
      ))}
    </div>
  );
}

function GridLines() {
  return (
    <div className="absolute inset-0 grid grid-rows-10">
      {Array.from({ length: 11 }).map((_, index) => (
        <span key={index} className="border-t border-[#e6f1ff]" />
      ))}
    </div>
  );
}

function BookingOverviewChart() {
  return (
    <div className="mt-5 flex h-[350px] gap-3">
      <AxisLabels />
      <div className="relative min-w-0 flex-1">
        <GridLines />
        <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 900 300" preserveAspectRatio="none">
          <path
            d="M 0 286 C 210 20 690 20 900 286"
            fill="none"
            stroke="#050505"
            strokeLinecap="round"
            strokeWidth="2.4"
          />
        </svg>
      </div>
    </div>
  );
}

function GroupedBarChart({
  series,
  data,
}: {
  series: Array<{ label: string; color: string }>;
  data: number[][];
}) {
  return (
    <div className="mt-7 flex h-[330px] gap-3">
      <AxisLabels />
      <div className="relative min-w-0 flex-1">
        <GridLines />
        <div className="absolute inset-x-0 bottom-0 top-4 flex items-end justify-around px-3">
          {data.map((group, groupIndex) => (
            <div key={groupIndex} className="flex h-full items-end gap-3">
              {group.map((value, valueIndex) => (
                <span
                  key={`${groupIndex}-${series[valueIndex].label}`}
                  className="w-3.5 rounded-t-[2px]"
                  style={{
                    height: `${value * 100}%`,
                    backgroundColor: series[valueIndex].color,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BookingAnalyticsBoard() {
  return (
    <div className="space-y-6 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[18px] font-semibold text-[#101828]">Booking Overview</h1>
            <p className="mt-1 text-[14px] font-medium text-[#806497]">
              Hover on chart to view the booking number
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Legend items={[{ label: "Booking", color: "#050505" }]} />
            <FilterButton>All Services</FilterButton>
            <FilterButton icon="calendar">From - to</FilterButton>
          </div>
        </div>

        <BookingOverviewChart />
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-[16px] font-semibold text-[#101828]">Booking Type</h2>
            <div className="flex flex-wrap items-center gap-3">
              <FilterButton>All Services</FilterButton>
              <FilterButton icon="calendar">From - to</FilterButton>
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <Legend items={bookingTypeSeries} />
          </div>
          <GroupedBarChart series={bookingTypeSeries} data={bookingTypeData} />
        </Card>

        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-[16px] font-semibold text-[#101828]">Booking Status</h2>
            <div className="flex flex-wrap items-center gap-3">
              <FilterButton>All Airports</FilterButton>
              <FilterButton icon="calendar">From - to</FilterButton>
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <Legend items={bookingStatusSeries} />
          </div>
          <GroupedBarChart series={bookingStatusSeries} data={bookingStatusData} />
        </Card>
      </div>
    </div>
  );
}
