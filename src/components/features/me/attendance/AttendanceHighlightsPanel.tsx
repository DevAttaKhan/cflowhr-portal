import { When } from "@/components/common"
import type { ComputedAttendanceHighlights } from "@/lib/attendance/compute-highlights"
import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

type AttendanceHighlightsPanelProps = {
  highlights: ComputedAttendanceHighlights
}

type MetricTone = "accent" | "warn" | "neutral"

const toneStyles: Record<
  MetricTone,
  { card: string; label: string; value: string; dot: string }
> = {
  accent: {
    card: "border-emerald-500/25 bg-emerald-500/[0.05]",
    label: "text-emerald-800/70 dark:text-emerald-300/70",
    value: "text-foreground",
    dot: "bg-emerald-500",
  },
  warn: {
    card: "border-amber-500/25 bg-amber-500/[0.05]",
    label: "text-amber-800/70 dark:text-amber-300/70",
    value: "text-foreground",
    dot: "bg-amber-500",
  },
  neutral: {
    card: "border-border/70 bg-card/60",
    label: "text-muted-foreground",
    value: "text-foreground",
    dot: "bg-muted-foreground/50",
  },
}

const ScoreRing = ({
  percent,
  label,
  hint,
}: {
  percent: number | null
  label: string
  hint: string
}) => {
  const value = percent ?? 0
  const circumference = 2 * Math.PI * 42
  const offset = circumference - (Math.min(100, value) / 100) * circumference
  const isGood = percent != null && percent >= 80
  const isOk = percent != null && percent >= 60

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border px-4 py-5 shadow-sm",
        percent == null
          ? "border-border/70 bg-card/60"
          : isGood
            ? "border-emerald-500/30 bg-emerald-500/[0.05]"
            : isOk
              ? "border-amber-500/25 bg-amber-500/[0.04]"
              : "border-border/70 bg-card/60"
      )}
    >
      <div className="relative size-28">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            className="stroke-muted"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            className={cn(
              percent == null
                ? "stroke-muted-foreground/40"
                : isGood
                  ? "stroke-emerald-500"
                  : isOk
                    ? "stroke-amber-500"
                    : "stroke-muted-foreground"
            )}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={percent == null ? circumference : offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-foreground text-2xl font-semibold tabular-nums">
            {percent == null ? "—" : `${percent}%`}
          </p>
          <p className="text-muted-foreground text-[10px] font-medium tracking-wide uppercase">
            {label}
          </p>
        </div>
      </div>
      <p className="text-muted-foreground mt-3 text-center text-xs">{hint}</p>
    </div>
  )
}

const MetricCard = ({
  label,
  value,
  hint,
  tone = "neutral",
  children,
}: {
  label: string
  value: string
  hint?: string
  tone?: MetricTone
  children?: ReactNode
}) => {
  const styles = toneStyles[tone]
  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl border px-4 py-4 shadow-sm",
        styles.card
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn("size-1.5 shrink-0 rounded-full", styles.dot)}
          aria-hidden
        />
        <p
          className={cn(
            "text-[11px] font-medium tracking-wide uppercase",
            styles.label
          )}
        >
          {label}
        </p>
      </div>
      <p
        className={cn(
          "mt-1.5 text-2xl font-semibold tracking-tight tabular-nums",
          styles.value
        )}
      >
        {value}
      </p>
      <When condition={Boolean(hint)}>
        <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
      </When>
      {children}
    </div>
  )
}

export const AttendanceHighlightsPanel = ({
  highlights,
}: AttendanceHighlightsPanelProps) => {
  const weekDelta = highlights.weekDeltaHours
  const weekDeltaLabel =
    weekDelta == null
      ? "No prior week in range"
      : weekDelta > 0
        ? `+${weekDelta.toFixed(1)}h vs last week`
        : weekDelta < 0
          ? `${weekDelta.toFixed(1)}h vs last week`
          : "Same as last week"

  return (
    <section aria-label="Attendance highlights" className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[11rem_1fr]">
        <ScoreRing
          percent={highlights.punctualityPercent}
          label="On time"
          hint={
            highlights.punctualityPercent == null
              ? "No timed days yet this month"
              : `${highlights.onTimeDays} on time · ${highlights.lateDays} late`
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <MetricCard
            tone="accent"
            label="Month hours"
            value={`${highlights.loggedMonthHours.toFixed(1)}h`}
            hint={
              highlights.expectedMonthHours > 0
                ? `of ${highlights.expectedMonthHours.toFixed(1)}h expected · ${highlights.monthHoursRemaining.toFixed(1)}h left`
                : undefined
            }
          >
            <div
              className="bg-muted mt-3 h-2 overflow-hidden rounded-full"
              role="progressbar"
              aria-valuenow={highlights.monthProgressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Month hours progress"
            >
              <div
                className="h-full rounded-full bg-emerald-500/80 transition-[width] duration-500"
                style={{
                  width: `${Math.min(100, highlights.monthProgressPercent)}%`,
                }}
              />
            </div>
          </MetricCard>

          <MetricCard
            tone={weekDelta != null && weekDelta < 0 ? "warn" : "accent"}
            label="This week"
            value={`${highlights.thisWeekHours.toFixed(1)}h`}
            hint={weekDeltaLabel}
          >
            <When condition={weekDelta != null}>
              <span
                className={cn(
                  "mt-3 inline-flex w-fit rounded-full px-2 py-0.5 text-xs font-medium",
                  weekDelta != null && weekDelta > 0
                    ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                    : weekDelta != null && weekDelta < 0
                      ? "bg-amber-500/10 text-amber-800 dark:text-amber-200"
                      : "bg-muted text-muted-foreground"
                )}
              >
                {weekDelta == null
                  ? "—"
                  : weekDelta > 0
                    ? "Up from last week"
                    : weekDelta < 0
                      ? "Down from last week"
                      : "Flat week-over-week"}
              </span>
            </When>
          </MetricCard>

          <MetricCard
            tone="neutral"
            label="Usual check-in"
            value={highlights.avgCheckInLabel ?? "—"}
            hint={
              highlights.avgCheckInLabel
                ? "Average arrival time this month"
                : "No check-ins logged yet"
            }
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          tone="accent"
          label="On-time streak"
          value={
            highlights.onTimeStreak > 0
              ? `${highlights.onTimeStreak} day${highlights.onTimeStreak === 1 ? "" : "s"}`
              : "—"
          }
          hint="Consecutive on-time workdays"
        />
        <MetricCard
          tone="neutral"
          label="Overtime"
          value={
            highlights.overtimeHours > 0
              ? `${highlights.overtimeHours.toFixed(1)}h`
              : "0h"
          }
          hint="Past shift end this month"
        />
        <MetricCard
          tone="neutral"
          label="Avg break"
          value={
            highlights.avgBreakMinutes != null
              ? `${highlights.avgBreakMinutes}m`
              : "—"
          }
          hint="On days you took a break"
        />
        <MetricCard
          tone="neutral"
          label="Longest day"
          value={
            highlights.bestDayHours != null
              ? `${highlights.bestDayHours.toFixed(1)}h`
              : "—"
          }
          hint={
            highlights.shortestDayHours != null
              ? `Shortest ${highlights.shortestDayHours.toFixed(1)}h`
              : "No worked days yet"
          }
        />
      </div>
    </section>
  )
}
