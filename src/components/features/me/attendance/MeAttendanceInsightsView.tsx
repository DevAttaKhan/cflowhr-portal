import { format, parseISO } from "date-fns"
import { useMemo, useState } from "react"

import { AttendanceStatusBadge } from "@/components/features/attendance/AttendanceStatusBadge"
import { PageFallback } from "@/components/common"
import { InsightStatCards } from "@/components/features/me/attendance/InsightStatCards"
import {
  MonthPicker,
  monthKeyFromDate,
  rangeForMonthKey,
} from "@/components/features/me/attendance/MonthPicker"
import { MonthlyDayChart } from "@/components/features/me/attendance/MonthlyDayChart"
import { formatMinutesAsHours } from "@/lib/attendance/format-minutes"
import { useGetMyAttendanceInsightsQuery } from "@/store/apis/me-attendance.api"
import type { AttendanceStatus } from "@/types/attendance.interface"

export const MeAttendanceInsightsView = () => {
  const [monthKey, setMonthKey] = useState(() => monthKeyFromDate(new Date()))
  const range = useMemo(() => rangeForMonthKey(monthKey), [monthKey])
  const todayKey = format(new Date(), "yyyy-MM-dd")

  const {
    data: insights,
    isLoading,
    isError,
    refetch,
  } = useGetMyAttendanceInsightsQuery(range)

  const handleMonthChange = (next: string) => {
    setMonthKey(next)
  }

  const daily = insights?.daily ?? []

  const stats = useMemo(() => {
    let present = 0
    let late = 0
    let absent = 0
    let onLeave = 0
    let totalWorkMinutes = 0
    let workedDays = 0

    for (const day of daily) {
      if (day.date > todayKey) {
        continue
      }
      switch (day.status as AttendanceStatus) {
        case "PRESENT":
        case "WORK_FROM_HOME":
        case "HALF_DAY":
          present += 1
          break
        case "LATE":
          late += 1
          break
        case "ABSENT":
          absent += 1
          break
        case "ON_LEAVE":
          onLeave += 1
          break
        default:
          break
      }
      if (day.workMinutes != null && day.workMinutes > 0) {
        totalWorkMinutes += day.workMinutes
        workedDays += 1
      }
    }

    const totalWorkHours = Math.round((totalWorkMinutes / 60) * 100) / 100
    const avgWorkHours =
      workedDays > 0
        ? Math.round((totalWorkHours / workedDays) * 100) / 100
        : 0
    const denom = present + late + absent
    const presentRate =
      denom > 0 ? Math.round(((present + late) / denom) * 100) : null

    return [
      {
        label: "Present",
        value: String(present),
        hint: presentRate != null ? `${presentRate}% of workdays` : undefined,
      },
      {
        label: "Late",
        value: String(late),
      },
      {
        label: "Absent",
        value: String(absent),
        hint: onLeave > 0 ? `${onLeave} on leave` : undefined,
      },
      {
        label: "Avg hours / day",
        value: workedDays > 0 ? avgWorkHours.toFixed(1) : "—",
        hint: workedDays > 0 ? `${totalWorkHours.toFixed(1)}h total` : undefined,
      },
    ]
  }, [daily, todayKey])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <MonthPicker value={monthKey} onChange={handleMonthChange} />
      </div>

      <PageFallback
        isLoading={isLoading}
        isError={isError}
        onRetry={() => void refetch()}
      >
        <InsightStatCards stats={stats} />

        <div className="mt-6">
          <MonthlyDayChart days={daily} monthKey={monthKey} />
        </div>

        <div className="border-border/50 bg-card/40 mt-6 overflow-hidden rounded-2xl border">
          <div className="border-border/50 flex items-center justify-between border-b px-4 py-3 sm:px-5">
            <h2 className="text-sm font-semibold tracking-tight">
              Day details
            </h2>
            <span className="text-muted-foreground text-xs">
              {daily.length} days
            </span>
          </div>
          <ul className="divide-border/50 max-h-[28rem] divide-y overflow-y-auto">
            {daily.length === 0 ? (
              <li className="text-muted-foreground px-4 py-8 text-center text-sm">
                No days in this month.
              </li>
            ) : (
              daily.map((row) => {
                const isUpcoming = row.date > todayKey
                const status = isUpcoming
                  ? ("ABSENT" as AttendanceStatus)
                  : row.status
                return (
                  <li
                    key={row.date}
                    className="hover:bg-muted/30 flex flex-wrap items-center justify-between gap-2 px-4 py-3 transition-colors sm:px-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="min-w-[8.5rem] text-sm font-medium tabular-nums">
                        {format(parseISO(row.date), "EEE, MMM d")}
                      </span>
                      {isUpcoming ? (
                        <span className="text-muted-foreground text-xs font-medium">
                          Upcoming
                        </span>
                      ) : (
                        <AttendanceStatusBadge status={status} />
                      )}
                    </div>
                    <span className="text-muted-foreground text-sm tabular-nums">
                      {isUpcoming
                        ? "—"
                        : formatMinutesAsHours(row.workMinutes)}
                      {!isUpcoming && row.lateMinutes > 0
                        ? ` · late ${row.lateMinutes}m`
                        : ""}
                    </span>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      </PageFallback>
    </div>
  )
}
