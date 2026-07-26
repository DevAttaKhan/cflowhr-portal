import { format, parseISO } from "date-fns"
import { useMemo, useState } from "react"

import { AttendanceStatusBadge } from "@/components/features/attendance/AttendanceStatusBadge"
import { PageFallback } from "@/components/common"
import { AttendanceHighlightsPanel } from "@/components/features/me/attendance/AttendanceHighlightsPanel"
import { MonthlyDayChart } from "@/components/features/me/attendance/MonthlyDayChart"
import { WeekdayHoursChart } from "@/components/features/me/attendance/WeekdayHoursChart"
import { WeeklyHoursChart } from "@/components/features/me/attendance/WeeklyHoursChart"
import { computeAttendanceHighlights } from "@/lib/attendance/compute-highlights"
import { formatMinutesAsHours } from "@/lib/attendance/format-minutes"
import { useGetMyAttendanceInsightsQuery } from "@/store/apis/me-attendance.api"
import type { AttendanceStatus } from "@/types/attendance.interface"

type MeAttendanceInsightsViewProps = {
  monthKey: string
  range: { from: string; to: string }
}

export const MeAttendanceInsightsView = ({
  monthKey,
  range,
}: MeAttendanceInsightsViewProps) => {
  const todayKey = format(new Date(), "yyyy-MM-dd")
  const [showWeekends, setShowWeekends] = useState(false)

  const {
    data: insights,
    isLoading,
    isError,
    refetch,
  } = useGetMyAttendanceInsightsQuery(range)

  const daily = insights?.daily ?? []
  const weekly = insights?.weekly ?? []

  const highlights = useMemo(
    () =>
      computeAttendanceHighlights(
        daily,
        weekly,
        insights?.expectedMonthHours ?? 0,
        todayKey
      ),
    [daily, weekly, insights?.expectedMonthHours, todayKey]
  )

  const detailDays = useMemo(() => {
    if (showWeekends) {
      return daily
    }
    return daily.filter(
      (day) => day.status !== "WEEKEND" && day.status !== "HOLIDAY"
    )
  }, [daily, showWeekends])

  const handleToggleWeekends = () => {
    setShowWeekends((prev) => !prev)
  }

  return (
    <PageFallback
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
    >
      <div className="flex flex-col gap-8">
        <AttendanceHighlightsPanel highlights={highlights} />

        <MonthlyDayChart days={daily} monthKey={monthKey} />

        <WeeklyHoursChart
          weeks={weekly}
          expectedWeeklyHours={insights?.expectedWeeklyHours ?? 40}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="border-border/50 from-background to-muted/15 flex h-[28rem] flex-col overflow-hidden rounded-2xl border bg-gradient-to-b">
            <div className="border-border/50 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-3.5 sm:px-5">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">
                  Day details
                </h2>
                <p className="text-muted-foreground text-xs">
                  {detailDays.length} days shown
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleWeekends}
                className="text-muted-foreground hover:text-foreground rounded-lg bg-muted/60 px-2.5 py-1 text-xs font-medium transition-colors"
                aria-pressed={showWeekends}
                aria-label={
                  showWeekends ? "Hide weekends" : "Show weekends"
                }
              >
                {showWeekends ? "Hide weekends" : "Show weekends"}
              </button>
            </div>
            <ul className="divide-border/50 min-h-0 flex-1 divide-y overflow-y-auto">
              {detailDays.length === 0 ? (
                <li className="text-muted-foreground px-4 py-8 text-center text-sm">
                  No days in this month.
                </li>
              ) : (
                detailDays.map((row) => {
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
                        <span className="min-w-[7.5rem] text-sm font-medium tabular-nums">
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
          </section>

          <WeekdayHoursChart days={daily} todayKey={todayKey} />
        </div>
      </div>
    </PageFallback>
  )
}
