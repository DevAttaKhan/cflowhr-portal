import { useState } from "react"
import { toast } from "sonner"

import { PageFallback } from "@/components/common"
import {
  AssignedLocationsList,
  PunchTimeline,
  TodayHeroClock,
  TodayInsightChips,
  TodayPunchPanel,
  WorkdayProgressCard,
} from "@/components/features/me/today"
import { extractErrorMessage } from "@/lib/error"
import {
  useGetMyAttendanceTodayQuery,
  useGetMyWorkLocationsQuery,
  usePunchMyAttendanceMutation,
} from "@/store/apis/me-attendance.api"
import type { AttendanceEventType } from "@/types/attendance.interface"

const readPosition = (): Promise<GeolocationPosition> =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    })
  })

export const MeTodayPage = () => {
  const {
    data: today,
    isLoading,
    isError,
    refetch,
  } = useGetMyAttendanceTodayQuery()
  const { data: locations = [] } = useGetMyWorkLocationsQuery()
  const [punch, { isLoading: isPunching }] = usePunchMyAttendanceMutation()
  const [geoError, setGeoError] = useState<string | null>(null)

  const handlePunch = async (type: AttendanceEventType) => {
    setGeoError(null)
    try {
      const position = await readPosition()
      await punch({
        type,
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracyMeters: position.coords.accuracy,
      }).unwrap()
      toast.success(
        type === "CHECK_IN"
          ? "Checked in"
          : type === "CHECK_OUT"
            ? "Checked out"
            : type === "BREAK_IN"
              ? "Break started"
              : "Break ended"
      )
    } catch (err) {
      const isGeoError =
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        typeof (err as { code: unknown }).code === "number"
      const message = isGeoError
        ? "Unable to read your location. Allow location access and try again."
        : (extractErrorMessage(err) ?? "Punch failed")
      setGeoError(message)
      toast.error(message)
    }
  }

  return (
    <div className="relative flex flex-1 flex-col gap-6 overflow-hidden p-4 sm:p-6 lg:px-8 lg:py-8">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-teal-500/10 via-sky-500/5 to-transparent"
        aria-hidden
      />

      <div className="relative">
        <TodayHeroClock />
        <p className="text-muted-foreground mt-2 max-w-xl text-sm">
          Punch with GPS from your assigned locations. Check out anytime —
          even mid-break.
        </p>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        {today ? (
          <div className="relative grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
            <div className="flex flex-col gap-6">
              <WorkdayProgressCard today={today} />
              <TodayInsightChips today={today} />
              <section className="border-border/60 bg-background/80 rounded-2xl border p-5 shadow-sm backdrop-blur">
                <h2 className="mb-4 text-sm font-semibold tracking-tight">
                  Actions
                </h2>
                <TodayPunchPanel
                  today={today}
                  isPunching={isPunching}
                  geoError={geoError}
                  onPunch={handlePunch}
                />
              </section>
            </div>

            <div className="flex flex-col gap-6">
              <section className="border-border/60 bg-background/80 rounded-2xl border p-5 shadow-sm backdrop-blur">
                <h2 className="mb-4 text-sm font-semibold tracking-tight">
                  Timeline
                </h2>
                <PunchTimeline today={today} />
              </section>
              <section className="border-border/60 bg-background/80 rounded-2xl border p-5 shadow-sm backdrop-blur">
                <h2 className="mb-4 text-sm font-semibold tracking-tight">
                  Assigned locations
                </h2>
                <AssignedLocationsList locations={locations} />
              </section>
            </div>
          </div>
        ) : null}
      </PageFallback>
    </div>
  )
}
