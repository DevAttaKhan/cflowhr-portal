import { getISODay, parseISO } from "date-fns"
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

import type { AttendanceInsightDay } from "@/types/attendance-insights.interface"

type WeekdayHoursChartProps = {
  days: AttendanceInsightDay[]
  todayKey: string
}

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const

const WEEKDAY_FILLS = [
  "#10b981",
  "#14b8a6",
  "#0ea5e9",
  "#6366f1",
  "#8b5cf6",
  "#94a3b8",
  "#94a3b8",
] as const

const ChartTooltip = ({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{
    payload?: { day: string; avgHours: number; totalHours: number; days: number }
  }>
}) => {
  if (!active || !payload?.[0]?.payload) {
    return null
  }
  const row = payload[0].payload
  return (
    <div className="border-border/70 bg-background rounded-xl border px-3 py-2.5 text-sm shadow-lg">
      <p className="font-medium">{row.day}</p>
      <p className="mt-1 tabular-nums">
        Avg {row.avgHours.toFixed(1)}h
        <span className="text-muted-foreground">
          {" "}
          · {row.totalHours.toFixed(1)}h total · {row.days} day
          {row.days === 1 ? "" : "s"}
        </span>
      </p>
    </div>
  )
}

export const WeekdayHoursChart = ({
  days,
  todayKey,
}: WeekdayHoursChartProps) => {
  const buckets = WEEKDAY_LABELS.map((label) => ({
    day: label,
    totalMinutes: 0,
    count: 0,
  }))

  for (const day of days) {
    if (day.date > todayKey) {
      continue
    }
    if (day.workMinutes == null || day.workMinutes <= 0) {
      continue
    }
    const isoDay = getISODay(parseISO(day.date)) // 1=Mon … 7=Sun
    const bucket = buckets[isoDay - 1]
    if (!bucket) {
      continue
    }
    bucket.totalMinutes += day.workMinutes
    bucket.count += 1
  }

  const chartData = buckets.map((bucket, index) => ({
    day: bucket.day,
    avgHours:
      bucket.count > 0
        ? Math.round((bucket.totalMinutes / bucket.count / 60) * 10) / 10
        : 0,
    totalHours: Math.round((bucket.totalMinutes / 60) * 10) / 10,
    days: bucket.count,
    fill: WEEKDAY_FILLS[index],
  }))

  const hasData = chartData.some((row) => row.days > 0)

  return (
    <section
      className="border-border/50 from-background to-muted/20 flex h-[28rem] flex-col rounded-2xl border bg-gradient-to-b p-4 sm:p-5"
      aria-label="Average hours by weekday"
    >
      <div className="mb-4">
        <h2 className="text-sm font-semibold tracking-tight">
          Hours by weekday
        </h2>
        <p className="text-muted-foreground mt-0.5 text-xs">
          Average hours worked on each day of the week
        </p>
      </div>

      <div className="min-h-0 flex-1">
        {!hasData ? (
          <p className="text-muted-foreground flex h-full items-center justify-center text-sm">
            No worked hours yet this month.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 4, left: -12, bottom: 0 }}
              barCategoryGap="22%"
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
              />
              <YAxis
                tick={{ fontSize: 11, fill: "currentColor" }}
                className="text-muted-foreground"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value: number) => `${value}h`}
                width={36}
              />
              <Tooltip
                cursor={{ fill: "currentColor", opacity: 0.04 }}
                content={<ChartTooltip />}
              />
              <Bar
                dataKey="avgHours"
                name="Avg hours"
                radius={[6, 6, 0, 0]}
                isAnimationActive={false}
                maxBarSize={36}
              >
                {chartData.map((row) => (
                  <Cell key={row.day} fill={row.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  )
}
