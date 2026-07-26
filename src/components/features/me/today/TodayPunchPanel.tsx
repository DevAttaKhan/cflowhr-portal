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
  // Checkout allowed anytime after check-in (auto-ends break on the server).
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

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <AttendanceStatusBadge status={today.status} />
        <When condition={today.onBreak}>
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-sm font-medium text-amber-800 dark:text-amber-200">
            On break — checkout ends it
          </span>
        </When>
        <When condition={today.checkedOut}>
          <span className="text-muted-foreground text-sm">Day complete</span>
        </When>
        <When condition={today.checkedIn && !today.checkedOut && !today.onBreak}>
          <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-sm font-medium text-teal-800 dark:text-teal-200">
            Working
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
          className="h-14 w-full text-base font-semibold shadow-md shadow-teal-500/20"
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
            variant="default"
            className={cn(
              "h-14 w-full text-base font-semibold",
              "bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600"
            )}
            disabled={isPunching}
            onClick={handleCheckOut}
            onKeyDown={handleCheckOutKeyDown}
            tabIndex={0}
            aria-label={
              today.onBreak
                ? "Check out and end break"
                : "Check out for today"
            }
          >
            <LogOutIcon className="size-5" aria-hidden />
            {isPunching
              ? "Getting location…"
              : today.onBreak
                ? "Check out (end break)"
                : "Check out"}
          </Button>
          <When condition={today.onBreak}>
            <p className="text-muted-foreground text-center text-xs">
              You can check out anytime — we&apos;ll close your break
              automatically.
            </p>
          </When>
        </div>
      </When>

      <When condition={!today.checkedOut && today.checkedIn}>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            className="flex-1 sm:flex-none"
            disabled={!canStartBreak || isPunching}
            onClick={handleStartBreak}
            aria-label="Start break"
          >
            <CoffeeIcon className="size-4" aria-hidden />
            Start break
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="flex-1 sm:flex-none"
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
        <p className="text-muted-foreground rounded-xl border border-dashed px-4 py-6 text-center text-sm">
          You&apos;re checked out for today. See you next shift.
        </p>
      </When>
    </div>
  )
}
