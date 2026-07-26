import {
  eachMonthOfInterval,
  endOfMonth,
  format,
  parse,
  startOfMonth,
  subMonths,
} from "date-fns"
import type { ChangeEvent } from "react"

type MonthPickerProps = {
  value: string
  onChange: (monthKey: string) => void
  monthsBack?: number
}

export const monthKeyFromDate = (date: Date): string =>
  format(startOfMonth(date), "yyyy-MM")

export const rangeForMonthKey = (monthKey: string) => {
  const start = parse(`${monthKey}-01`, "yyyy-MM-dd", new Date())
  return {
    from: format(startOfMonth(start), "yyyy-MM-dd"),
    to: format(endOfMonth(start), "yyyy-MM-dd"),
  }
}

export const buildMonthOptions = (monthsBack = 11) => {
  const end = startOfMonth(new Date())
  const start = subMonths(end, monthsBack)
  return eachMonthOfInterval({ start, end })
    .reverse()
    .map((month) => ({
      value: monthKeyFromDate(month),
      label: format(month, "MMMM yyyy"),
    }))
}

export const MonthPicker = ({
  value,
  onChange,
  monthsBack = 11,
}: MonthPickerProps) => {
  const options = buildMonthOptions(monthsBack)

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value)
  }

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        Month
      </span>
      <select
        className="border-border/70 bg-background text-foreground h-10 min-w-[12rem] rounded-xl border px-3 text-sm font-medium shadow-sm outline-none transition-[border-color,box-shadow] focus-visible:border-teal-600/50 focus-visible:ring-2 focus-visible:ring-teal-600/20"
        value={value}
        onChange={handleChange}
        aria-label="Select attendance month"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
