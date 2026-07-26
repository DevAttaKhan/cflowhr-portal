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
  tone: "work" | "break"
}) => {
  const clamped = Math.min(100, Math.max(0, percent))
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{valueLabel}</span>
      </div>
      <div
        className="bg-muted h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-700 ease-out",
            tone === "work" && "bg-emerald-500",
            tone === "break" && "bg-amber-500"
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

  let shiftLabel: string | null = null
  if (today.shift) {
    shiftLabel = `${today.shift.startTime} – ${today.shift.endTime}`
  }

  const breakTarget = today.shift?.breakMinutes ?? null
  const breakPercent =
    breakTarget != null && breakTarget > 0
      ? (breakMinutes / breakTarget) * 100
      : breakMinutes > 0
        ? 100
        : 0

  const remainingLabel =
    expected == null
      ? "—"
      : overtimeMinutes > 0
        ? `+${formatMinutesClock(overtimeMinutes)}`
        : formatMinutesClock(Math.max(0, remainingMinutes ?? 0))

  return (
    <div className="border-border/60 bg-card/30 rounded-2xl border p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Today&apos;s progress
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
        <When condition={Boolean(shiftLabel)}>
          <p className="text-muted-foreground bg-muted/50 rounded-lg px-3 py-1.5 text-xs font-medium">
            Shift {shiftLabel}
          </p>
        </When>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="border-border/50 rounded-xl border px-3 py-2.5">
          <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
            Spent
          </p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums">
            {formatMinutesClock(workMinutes)}
          </p>
        </div>
        <div className="border-border/50 rounded-xl border px-3 py-2.5">
          <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
            {overtimeMinutes > 0 ? "Overtime" : "Remaining"}
          </p>
          <p
            className={cn(
              "mt-0.5 text-lg font-semibold tabular-nums",
              overtimeMinutes > 0 && "text-emerald-600 dark:text-emerald-400"
            )}
          >
            {remainingLabel}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-4">
        <When condition={expected != null && expected > 0}>
          <ProgressTrack
            label="Toward expected hours"
            valueLabel={`${Math.min(999, Math.round(workPercent))}%`}
            percent={workPercent}
            tone="work"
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

      <When condition={today.lateMinutes > 0}>
        <p className="text-amber-700 dark:text-amber-300 mt-4 text-sm">
          Late by {formatMinutesClock(today.lateMinutes)}
        </p>
      </When>
    </div>
  )
}
