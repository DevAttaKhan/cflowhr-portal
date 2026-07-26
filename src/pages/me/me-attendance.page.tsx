import { useMemo, useState } from "react"

import { MeAttendanceInsightsView } from "@/components/features/me/attendance"
import {
  MonthPicker,
  monthKeyFromDate,
  rangeForMonthKey,
} from "@/components/features/me/attendance/MonthPicker"

export const MeAttendancePage = () => {
  const [monthKey, setMonthKey] = useState(() => monthKeyFromDate(new Date()))
  const range = useMemo(() => rangeForMonthKey(monthKey), [monthKey])

  return (
    <div className="relative flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            My attendance
          </h1>
          <p className="text-muted-foreground mt-1 max-w-xl text-sm">
            Punctuality, hours vs target, and weekly trends for the month you
            pick.
          </p>
        </div>
        <MonthPicker value={monthKey} onChange={setMonthKey} />
      </div>
      <MeAttendanceInsightsView monthKey={monthKey} range={range} />
    </div>
  )
}
