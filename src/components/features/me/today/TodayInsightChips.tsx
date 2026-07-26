import { When } from "@/components/common"
import { formatMinutesClock } from "@/lib/attendance/format-minutes"
import {
  computeLiveBreakMinutes,
  computeLiveWorkMinutes,
} from "@/lib/attendance/live-work-minutes"
import { useLiveClock } from "@/hooks/use-live-clock"
import type { TodayAttendance } from "@/types/attendance.interface"

type TodayInsightChipsProps = {
  today: TodayAttendance
}

const Chip = ({
  label,
  value,
  tone = "default",
}: {
  label: string
  value: string
  tone?: "default" | "warn" | "good"
}) => (
  <div
    className={
      tone === "warn"
        ? "rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2"
        : tone === "good"
          ? "rounded-xl border border-teal-500/30 bg-teal-500/10 px-3 py-2"
          : "border-border/60 bg-background/70 rounded-xl border px-3 py-2"
    }
  >
    <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
      {label}
    </p>
    <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
  </div>
)

export const TodayInsightChips = ({ today }: TodayInsightChipsProps) => {
  const ticking = today.checkedIn && !today.checkedOut
  const now = useLiveClock(ticking)
  const workMinutes = computeLiveWorkMinutes(today, now.getTime())
  const breakMinutes = computeLiveBreakMinutes(today, now.getTime())
  const expected = today.shift?.expectedWorkMinutes ?? null
  const remaining =
    expected != null ? Math.max(0, expected - workMinutes) : null
  const overtime =
    expected != null && workMinutes > expected
      ? workMinutes - expected
      : today.overtimeMinutes

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Chip
        label="Spent"
        value={formatMinutesClock(workMinutes)}
        tone={today.checkedIn ? "good" : "default"}
      />
      <Chip
        label={overtime > 0 ? "Overtime" : "Remaining"}
        value={
          expected == null
            ? "—"
            : overtime > 0
              ? `+${formatMinutesClock(overtime)}`
              : formatMinutesClock(remaining)
        }
        tone={overtime > 0 ? "good" : remaining === 0 ? "good" : "default"}
      />
      <Chip
        label="Break"
        value={formatMinutesClock(breakMinutes)}
        tone={today.onBreak ? "warn" : "default"}
      />
      <When condition={today.lateMinutes > 0}>
        <Chip
          label="Late"
          value={formatMinutesClock(today.lateMinutes)}
          tone="warn"
        />
      </When>
      <When condition={!today.checkedIn}>
        <Chip label="Status" value="Not started" />
      </When>
      <When condition={today.onBreak}>
        <Chip label="Status" value="On break" tone="warn" />
      </When>
      <When condition={today.checkedOut}>
        <Chip label="Status" value="Complete" tone="good" />
      </When>
      <When condition={today.checkedIn && !today.checkedOut && !today.onBreak}>
        <Chip label="Status" value="On the clock" tone="good" />
      </When>
    </div>
  )
}
