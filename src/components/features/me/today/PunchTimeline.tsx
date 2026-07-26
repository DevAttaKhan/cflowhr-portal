import { CoffeeIcon, LogInIcon, LogOutIcon } from "lucide-react"

import { When } from "@/components/common"
import { formatAttendanceTime } from "@/lib/attendance/format-dates"
import { cn } from "@/lib/utils"
import type { TodayAttendance } from "@/types/attendance.interface"

type PunchTimelineProps = {
  today: TodayAttendance
}

type TimelineStep = {
  key: string
  label: string
  time: string | null | undefined
  done: boolean
  active?: boolean
  icon: typeof LogInIcon
}

export const PunchTimeline = ({ today }: PunchTimelineProps) => {
  const steps: TimelineStep[] = [
    {
      key: "in",
      label: "Check in",
      time: today.checkIn?.timestamp,
      done: today.checkedIn,
      icon: LogInIcon,
    },
    {
      key: "break-in",
      label: "Break start",
      time: today.breakIn?.timestamp,
      done: Boolean(today.breakInId || today.breakIn),
      active: today.onBreak,
      icon: CoffeeIcon,
    },
    {
      key: "break-out",
      label: "Break end",
      time: today.breakOut?.timestamp,
      done: Boolean(today.breakOutId || today.breakOut),
      icon: CoffeeIcon,
    },
    {
      key: "out",
      label: "Check out",
      time: today.checkOut?.timestamp,
      done: today.checkedOut,
      icon: LogOutIcon,
    },
  ]

  return (
    <ol className="flex flex-col gap-0" aria-label="Today's punch timeline">
      {steps.map((step, index) => {
        const Icon = step.icon
        const isLast = index === steps.length - 1
        return (
          <li key={step.key} className="relative flex gap-3 pb-4 last:pb-0">
            <When condition={!isLast}>
              <span
                className={cn(
                  "absolute top-8 left-[15px] h-[calc(100%-1.5rem)] w-px",
                  step.done ? "bg-teal-500/50" : "bg-border"
                )}
                aria-hidden
              />
            </When>
            <span
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors",
                step.done &&
                  "border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-teal-950",
                step.active &&
                  !step.done &&
                  "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300",
                !step.done &&
                  !step.active &&
                  "border-border bg-muted text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-sm font-medium">{step.label}</p>
              <p className="text-muted-foreground text-xs tabular-nums">
                {step.done || step.time
                  ? formatAttendanceTime(step.time)
                  : step.active
                    ? "In progress"
                    : "Pending"}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
