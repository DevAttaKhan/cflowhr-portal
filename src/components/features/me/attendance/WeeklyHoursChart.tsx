import { format, parseISO } from "date-fns"
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import type { AttendanceInsightWeek } from "@/types/attendance-insights.interface"

type WeeklyHoursChartProps = {
  weeks: AttendanceInsightWeek[]
  expectedWeeklyHours: number
}

const currentIsoWeekKey = (todayKey: string): string => {
  const d = parseISO(todayKey)
  const day = d.getUTCDay() === 0 ? 7 : d.getUTCDay()
  const thursday = new Date(d)
  thursday.setUTCDate(d.getUTCDate() + 4 - day)
  const year = thursday.getUTCFullYear()
  const yearStart = new Date(Date.UTC(year, 0, 1))
  const week =
    Math.floor((thursday.getTime() - yearStart.getTime()) / 86_400_000 / 7) + 1
  return `${year}-W${String(week).padStart(2, "0")}`
}

const ChartTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ name?: string; value?: number; color?: string }>
  label?: string
}) => {
  if (!active || !payload?.length) {
    return null
  }
  return (
    <div className="border-border/70 bg-background rounded-xl border px-3 py-2.5 text-sm shadow-lg">
      <p className="font-medium">{label}</p>
      <ul className="mt-1.5 flex flex-col gap-1">
        {payload.map((entry) => (
          <li
            key={entry.name}
            className="flex items-center gap-2 text-xs tabular-nums"
          >
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color }}
              aria-hidden
            />
            <span className="text-muted-foreground">{entry.name}</span>
            <span className="font-medium">
              {Number(entry.value ?? 0).toFixed(1)}h
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export const WeeklyHoursChart = ({
  weeks,
  expectedWeeklyHours,
}: WeeklyHoursChartProps) => {
  const todayKey = format(new Date(), "yyyy-MM-dd")
  const isoWeek = currentIsoWeekKey(todayKey)

  const chartData = weeks.map((week, index) => ({
    week: `Week ${index + 1}`,
    needed: week.expectedHours,
    logged: week.workHours,
  }))

  const thisWeek =
    weeks.find((week) => week.week === isoWeek) ?? weeks[weeks.length - 1]

  const logged = thisWeek?.workHours ?? 0
  const needed = thisWeek?.expectedHours ?? expectedWeeklyHours
  const pct =
    needed > 0 ? Math.min(999, Math.round((logged / needed) * 100)) : 0
  const remaining = Math.max(0, Math.round((needed - logged) * 10) / 10)
  const targetMet = needed > 0 && logged >= needed

  return (
    <section
      className="border-border/50 from-background to-muted/20 rounded-2xl border bg-gradient-to-b p-4 sm:p-6"
      aria-label="Weekly hours needed vs logged"
    >
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Weekly hours
          </h2>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Hours needed vs hours you&apos;ve logged each week
          </p>
        </div>
        <div className="border-border/50 bg-card/50 flex flex-wrap gap-4 rounded-xl border px-4 py-3">
          <div>
            <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
              This week logged
            </p>
            <p className="mt-0.5 text-lg font-semibold tabular-nums">
              {logged.toFixed(1)}h
              <span className="text-muted-foreground text-sm font-normal">
                {" "}
                / {needed.toFixed(1)}h
              </span>
            </p>
          </div>
          <div className="border-border/60 hidden h-auto self-stretch border-l sm:block" />
          <div>
            <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
              Progress
            </p>
            <p className="mt-0.5 text-lg font-semibold tabular-nums">
              {pct}%
              <span className="text-muted-foreground text-sm font-normal">
                {targetMet
                  ? " · target met"
                  : remaining > 0
                    ? ` · ${remaining.toFixed(1)}h left`
                    : ""}
              </span>
            </p>
          </div>
          <div className="border-border/60 hidden h-auto self-stretch border-l sm:block" />
          <div>
            <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
              Full week target
            </p>
            <p className="mt-0.5 text-lg font-semibold tabular-nums">
              {expectedWeeklyHours.toFixed(0)}h
            </p>
          </div>
        </div>
      </div>

      <div className="h-64 w-full sm:h-72">
        {chartData.length === 0 ? (
          <p className="text-muted-foreground flex h-full items-center justify-center text-sm">
            No weekly data for this month.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 12, right: 12, left: -8, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="currentColor"
                className="text-border/50"
              />
              <XAxis
                dataKey="week"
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
                width={40}
                domain={[0, "auto"]}
              />
              <Tooltip content={<ChartTooltip />} />
              <Legend
                verticalAlign="top"
                height={36}
                iconType="circle"
                wrapperStyle={{ fontSize: 12 }}
              />
              <Line
                type="monotone"
                dataKey="needed"
                name="Hours needed"
                stroke="#94a3b8"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={{ r: 3, fill: "#94a3b8" }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="logged"
                name="Hours logged"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#10b981" }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  )
}
