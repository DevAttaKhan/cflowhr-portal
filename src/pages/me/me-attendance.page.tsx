import { MeAttendanceInsightsView } from "@/components/features/me/attendance"

export const MeAttendancePage = () => (
  <div className="relative flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:px-8 lg:py-8">
    <div className="relative flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          My attendance
        </h1>
        <p className="text-muted-foreground mt-1 max-w-2xl text-sm">
          Monthly hours by day — color shows on-time, late, absent, leave, and
          weekends.
        </p>
      </div>
    </div>
    <MeAttendanceInsightsView />
  </div>
)
