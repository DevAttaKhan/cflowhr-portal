import { set } from "date-fns"

import { When } from "@/components/common"
import { formatMinutesClock } from "@/lib/attendance/format-minutes"
import {
  computeLiveBreakMinutes,
  computeLiveWorkMinutes,
} from "@/lib/attendance/live-work-minutes"
import { cn } from "@/lib/utils"
import { useLiveClock } from "@/hooks/use-live-clock"
import type { TodayAttendance } from "@/types/attendance.interface"

type WorkdayProgressCardProps = {
  today: TodayAttendance
}

const parseShiftOnDate = (base: Date, hhmm: string) => {
  const [hours, minutes] = hhmm.split(":").map(Number)
  return set(base, {
    hours: hours || 0,
    minutes: minutes || 0,
    seconds: 0,
    milliseconds: 0,
  })
}

const ProgressTrack = ({
  label,
  valueLabel,
  percent,
  tone,
}: {
  label: string
  valueLabel: string
  percent: number
  tone: "work" | "shift" | "break"
}) => {
  const clamped = Math.min(100, Math.max(0, percent))
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{valueLabel}</span>
      </div>
      <div
        className="bg-muted h-2.5 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-700 ease-out",
            tone === "work" && "bg-teal-600 dark:bg-teal-400",
            tone === "shift" && "bg-sky-600 dark:bg-sky-400",
            tone === "break" && "bg-amber-500 dark:bg-amber-400"
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}

export const WorkdayProgressCard = ({ today }: WorkdayProgressCardProps) => {
  const ticking = today.checkedIn && !today.checkedOut
  const now = useLiveClock(ticking || Boolean(today.shift))
  const workMinutes = computeLiveWorkMinutes(today, now.getTime())
  const breakMinutes = computeLiveBreakMinutes(today, now.getTime())
  const expected = today.shift?.expectedWorkMinutes ?? null
  const remainingMinutes = expected != null ? expected - workMinutes : null
  const overtimeMinutes =
    remainingMinutes != null && remainingMinutes < 0
      ? Math.abs(remainingMinutes)
      : today.overtimeMinutes > 0
        ? today.overtimeMinutes
        : 0

  const workPercent =
    expected != null && expected > 0 ? (workMinutes / expected) * 100 : 0

  let shiftPercent = 0
  let shiftLabel = "No shift assigned"
  if (today.shift) {
    const start = parseShiftOnDate(now, today.shift.startTime)
    let end = parseShiftOnDate(now, today.shift.endTime)
    if (end.getTime() <= start.getTime()) {
      end = new Date(end.getTime() + 86_400_000)
    }
    const span = end.getTime() - start.getTime()
    const elapsed = now.getTime() - start.getTime()
    shiftPercent = span > 0 ? (elapsed / span) * 100 : 0
    shiftLabel = `${today.shift.startTime} – ${today.shift.endTime}`
  }

  const breakTarget = today.shift?.breakMinutes ?? null
  const breakPercent =
    breakTarget != null && breakTarget > 0
      ? (breakMinutes / breakTarget) * 100
      : breakMinutes > 0
        ? 100
        : 0

  return (
    <div className="border-border/60 from-teal-500/8 via-background to-sky-500/8 relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 shadow-sm">
      <div
        className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-teal-500/10 blur-2xl"
        aria-hidden
      />
      <div className="relative flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              Work progress
            </p>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
              {formatMinutesClock(workMinutes)}
            </p>
            <When condition={expected != null}>
              <p className="text-muted-foreground mt-0.5 text-sm">
                of {formatMinutesClock(expected)} expected
              </p>
            </When>
          </div>
          <When condition={Boolean(today.shift)}>
            <p className="text-muted-foreground rounded-lg bg-background/60 px-3 py-1.5 text-xs font-medium backdrop-blur">
              Shift {shiftLabel}
            </p>
          </When>
        </div>

        <div className="flex flex-col gap-4">
          <When condition={expected != null && expected > 0}>
            <ProgressTrack
              label="Toward expected hours"
              valueLabel={`${Math.min(999, Math.round(workPercent))}% · ${
                remainingMinutes != null && remainingMinutes > 0
                  ? `${formatMinutesClock(remainingMinutes)} left`
                  : overtimeMinutes > 0
                    ? `${formatMinutesClock(overtimeMinutes)} over`
                    : "done"
              }`}
              percent={workPercent}
              tone="work"
            />
          </When>
          <When condition={Boolean(today.shift)}>
            <ProgressTrack
              label="Shift window"
              valueLabel={
                shiftPercent < 0
                  ? "Before start"
                  : shiftPercent > 100
                    ? "Past end"
                    : `${Math.round(Math.min(100, Math.max(0, shiftPercent)))}%`
              }
              percent={shiftPercent}
              tone="shift"
            />
          </When>
          <When condition={today.onBreak || breakMinutes > 0}>
            <ProgressTrack
              label={today.onBreak ? "Break (live)" : "Break taken"}
              valueLabel={
                breakTarget != null
                  ? `${formatMinutesClock(breakMinutes)} / ${formatMinutesClock(breakTarget)}`
                  : formatMinutesClock(breakMinutes)
              }
              percent={breakPercent}
              tone="break"
            />
          </When>
        </div>
      </div>
    </div>
  )
}
