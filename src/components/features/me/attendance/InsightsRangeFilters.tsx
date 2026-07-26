import type { ChangeEvent } from "react"
import { format, startOfMonth, subDays } from "date-fns"

type InsightsRangeFiltersProps = {
  from: string
  to: string
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onLast30Days: () => void
  onThisMonth: () => void
}

export const InsightsRangeFilters = ({
  from,
  to,
  onFromChange,
  onToChange,
  onLast30Days,
  onThisMonth,
}: InsightsRangeFiltersProps) => {
  const handleFromChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFromChange(event.target.value)
  }

  const handleToChange = (event: ChangeEvent<HTMLInputElement>) => {
    onToChange(event.target.value)
  }

  return (
    <div className="border-border/60 bg-background/80 flex flex-wrap items-end gap-3 rounded-2xl border p-4 shadow-sm">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground text-xs font-medium">From</span>
        <input
          type="date"
          className="border-input bg-background h-9 rounded-lg border px-3 text-sm"
          value={from}
          onChange={handleFromChange}
          aria-label="From date"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground text-xs font-medium">To</span>
        <input
          type="date"
          className="border-input bg-background h-9 rounded-lg border px-3 text-sm"
          value={to}
          onChange={handleToChange}
          aria-label="To date"
        />
      </label>
      <div className="flex flex-wrap gap-2 pb-0.5">
        <button
          type="button"
          className="bg-muted hover:bg-muted/80 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
          onClick={onLast30Days}
          aria-label="Show last 30 days"
        >
          Last 30 days
        </button>
        <button
          type="button"
          className="bg-muted hover:bg-muted/80 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
          onClick={onThisMonth}
          aria-label="Show this month"
        >
          This month
        </button>
      </div>
    </div>
  )
}

export const defaultInsightsRange = () => ({
  from: format(startOfMonth(new Date()), "yyyy-MM-dd"),
  to: format(new Date(), "yyyy-MM-dd"),
})

export const last30DaysRange = () => ({
  from: format(subDays(new Date(), 29), "yyyy-MM-dd"),
  to: format(new Date(), "yyyy-MM-dd"),
})
