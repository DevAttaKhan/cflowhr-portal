import { format, parseISO } from "date-fns"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  MONTH_CHART_LABELS,
  monthChartFill,
  monthChartMinHours,
  type MonthChartStatus,
} from "@/lib/attendance/month-chart-colors"
import type { AttendanceInsightDay } from "@/types/attendance-insights.interface"
import type { AttendanceStatus } from "@/types/attendance.interface"

type MonthlyDayChartProps = {
  days: AttendanceInsightDay[]
  monthKey: string
}

type ChartRow = {
  day: number
  fullDate: string
  status: MonthChartStatus
  workHours: number
  barHours: number
  lateMinutes: number
  label: string
}

const LEGEND_ITEMS: MonthChartStatus[] = [
  "PRESENT",
  "LATE",
  "ABSENT",
  "ON_LEAVE",
  "WEEKEND",
]

const buildChartRows = (
  days: AttendanceInsightDay[],
  todayKey: string
): ChartRow[] =>
  days.map((day) => {
    const isUpcoming = day.date > todayKey
    const status: MonthChartStatus = isUpcoming
      ? "UPCOMING"
      : (day.status as AttendanceStatus)
    const workHours =
      day.workMinutes != null && day.workMinutes > 0
        ? Math.round((day.workMinutes / 60) * 100) / 100
        : 0
    const barHours = Math.max(workHours, monthChartMinHours(status))
    return {
      day: Number(day.date.slice(8, 10)),
      fullDate: day.date,
      status,
      workHours,
      barHours,
      lateMinutes: day.lateMinutes,
      label: MONTH_CHART_LABELS[status],
    }
  })

const ChartTooltip = ({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: ChartRow }>
}) => {
  if (!active || !payload?.[0]) {
    return null
  }
  const row = payload[0].payload
  const dateLabel = format(parseISO(row.fullDate), "EEE, MMM d")
  return (
    <div className="border-border/70 bg-background rounded-xl border px-3 py-2.5 text-sm shadow-lg">
      <div className="flex items-center gap-2">
        <span
          className="size-2.5 shrink-0 rounded-sm"
          style={{ backgroundColor: monthChartFill(row.status) }}
          aria-hidden
        />
        <p className="font-medium">{dateLabel}</p>
      </div>
      <p className="text-muted-foreground mt-1 text-xs">{row.label}</p>
      <p className="mt-1.5 font-medium tabular-nums">
        {row.workHours > 0
          ? `${row.workHours.toFixed(1)}h worked`
          : row.status === "UPCOMING"
            ? "Not yet"
            : "No hours logged"}
      </p>
      {row.lateMinutes > 0 ? (
        <p className="text-amber-600 dark:text-amber-400 mt-0.5 text-xs tabular-nums">
          Late {row.lateMinutes}m
        </p>
      ) : null}
    </div>
  )
}

const ChartLegend = () => (
  <ul className="flex flex-wrap gap-x-3 gap-y-2" aria-label="Status legend">
    {LEGEND_ITEMS.map((status) => (
      <li
        key={status}
        className="bg-muted/50 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs"
      >
        <span
          className="size-2.5 rounded-full"
          style={{ backgroundColor: monthChartFill(status) }}
          aria-hidden
        />
        <span className="text-foreground/80 font-medium">
          {MONTH_CHART_LABELS[status]}
        </span>
      </li>
    ))}
  </ul>
)

export const MonthlyDayChart = ({ days, monthKey }: MonthlyDayChartProps) => {
  const todayKey = format(new Date(), "yyyy-MM-dd")
  const data = buildChartRows(days, todayKey)
  const maxHours = Math.max(8, ...data.map((row) => row.workHours), 1)
  const monthLabel = format(parseISO(`${monthKey}-01`), "MMMM yyyy")

  return (
    <section
      className="border-border/50 from-background to-muted/20 rounded-2xl border bg-gradient-to-b p-4 sm:p-6"
      aria-label={`Daily hours for ${monthLabel}`}
    >
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Daily hours
          </h2>
          <p className="text-muted-foreground mt-0.5 text-sm">
            One bar per day · height shows hours worked
          </p>
        </div>
        <ChartLegend />
      </div>

      <div className="h-72 w-full sm:h-[22rem]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 12, right: 8, left: -8, bottom: 4 }}
            barCategoryGap="14%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="currentColor"
              className="text-border/50"
            />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-muted-foreground"
              tickLine={false}
              axisLine={false}
              interval={0}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-muted-foreground"
              tickLine={false}
              axisLine={false}
              domain={[0, Math.ceil(maxHours + 0.5)]}
              tickFormatter={(value: number) => `${value}h`}
              width={36}
            />
            <Tooltip
              cursor={{ fill: "currentColor", opacity: 0.05 }}
              content={<ChartTooltip />}
            />
            <Bar
              dataKey="barHours"
              name="Hours"
              radius={[5, 5, 0, 0]}
              isAnimationActive={false}
              maxBarSize={32}
            >
              {data.map((row) => (
                <Cell
                  key={row.fullDate}
                  fill={monthChartFill(row.status)}
                  fillOpacity={row.status === "UPCOMING" ? 0.45 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
