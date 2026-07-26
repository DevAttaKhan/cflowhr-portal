import { CoffeeIcon, LogInIcon, LogOutIcon } from "lucide-react"
import type { KeyboardEvent } from "react"

import { When } from "@/components/common"
import { AttendanceStatusBadge } from "@/components/features/attendance/AttendanceStatusBadge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { TodayAttendance } from "@/types/attendance.interface"

type TodayPunchPanelProps = {
  today: TodayAttendance
  isPunching: boolean
  geoError: string | null
  onPunch: (type: "CHECK_IN" | "CHECK_OUT" | "BREAK_IN" | "BREAK_OUT") => void
}

export const TodayPunchPanel = ({
  today,
  isPunching,
  geoError,
  onPunch,
}: TodayPunchPanelProps) => {
  const canCheckIn = !today.checkedIn
  const canStartBreak =
    today.checkedIn &&
    !today.checkedOut &&
    !today.onBreak &&
    !today.breakInId &&
    !today.breakIn
  const canEndBreak = today.onBreak
  const canCheckOut = today.checkedIn && !today.checkedOut

  const handleCheckOut = () => {
    onPunch("CHECK_OUT")
  }

  const handleCheckIn = () => {
    onPunch("CHECK_IN")
  }

  const handleStartBreak = () => {
    onPunch("BREAK_IN")
  }

  const handleEndBreak = () => {
    onPunch("BREAK_OUT")
  }

  const handleCheckOutKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      if (canCheckOut && !isPunching) {
        handleCheckOut()
      }
    }
  }

  const statusLabel = today.onBreak
    ? "On break"
    : today.checkedOut
      ? "Day complete"
      : today.checkedIn
        ? "Working"
        : "Not started"

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <AttendanceStatusBadge status={today.status} />
        <span className="text-muted-foreground text-sm">{statusLabel}</span>
        <When condition={today.onBreak}>
          <span className="text-muted-foreground text-xs">
            · checkout ends break
          </span>
        </When>
      </div>

      <When condition={Boolean(geoError)}>
        <p
          className="border-destructive/40 bg-destructive/10 text-destructive rounded-xl border px-3 py-2 text-sm"
          role="alert"
        >
          {geoError}
        </p>
      </When>

      <When condition={canCheckIn}>
        <Button
          type="button"
          size="lg"
          className="h-12 w-full text-base font-semibold"
          disabled={isPunching}
          onClick={handleCheckIn}
          aria-label="Check in for today"
        >
          <LogInIcon className="size-5" aria-hidden />
          {isPunching ? "Getting location…" : "Check in"}
        </Button>
      </When>

      <When condition={canCheckOut}>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            size="lg"
            className={cn(
              "h-12 w-full text-base font-semibold",
              "bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600"
            )}
            disabled={isPunching}
            onClick={handleCheckOut}
            onKeyDown={handleCheckOutKeyDown}
            tabIndex={0}
            aria-label={
              today.onBreak ? "Check out and end break" : "Check out for today"
            }
          >
            <LogOutIcon className="size-5" aria-hidden />
            {isPunching
              ? "Getting location…"
              : today.onBreak
                ? "Check out (end break)"
                : "Check out"}
          </Button>
        </div>
      </When>

      <When condition={!today.checkedOut && today.checkedIn}>
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={!canStartBreak || isPunching}
            onClick={handleStartBreak}
            aria-label="Start break"
          >
            <CoffeeIcon className="size-4" aria-hidden />
            Start break
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={!canEndBreak || isPunching}
            onClick={handleEndBreak}
            aria-label="End break"
          >
            <CoffeeIcon className="size-4" aria-hidden />
            End break
          </Button>
        </div>
      </When>

      <When condition={today.checkedOut}>
        <p className="text-muted-foreground border-border/60 rounded-xl border border-dashed px-4 py-5 text-center text-sm">
          Checked out for today. See you next shift.
        </p>
      </When>
    </div>
  )
}
