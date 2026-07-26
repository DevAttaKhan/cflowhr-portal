import { format } from "date-fns"

import { useLiveClock } from "@/hooks/use-live-clock"

export const TodayHeroClock = () => {
  const now = useLiveClock(true)

  return (
    <div className="flex flex-col gap-1">
      <p className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
        {format(now, "EEEE")}
      </p>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {format(now, "MMMM d, yyyy")}
        </h1>
        <p
          className="font-mono text-2xl font-medium tabular-nums tracking-tight sm:text-3xl"
          aria-live="polite"
          aria-atomic="true"
        >
          {format(now, "h:mm:ss a")}
        </p>
      </div>
    </div>
  )
}
