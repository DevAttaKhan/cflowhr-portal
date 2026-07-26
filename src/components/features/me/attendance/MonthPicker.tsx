import {
  eachMonthOfInterval,
  endOfMonth,
  format,
  parse,
  startOfMonth,
  subMonths,
} from "date-fns"

import { SelectDropdown } from "@/components/common/SelectDropdown"

export type MonthOption = {
  id: string
  label: string
}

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

export const buildMonthOptions = (monthsBack = 11): MonthOption[] => {
  const end = startOfMonth(new Date())
  const start = subMonths(end, monthsBack)
  return eachMonthOfInterval({ start, end })
    .reverse()
    .map((month) => ({
      id: monthKeyFromDate(month),
      label: format(month, "MMMM yyyy"),
    }))
}

export const MonthPicker = ({
  value,
  onChange,
  monthsBack = 11,
}: MonthPickerProps) => {
  const options = buildMonthOptions(monthsBack)

  const handleChange = (option: MonthOption) => {
    onChange(option.id)
  }

  return (
    <div className="w-full sm:w-56">
      <SelectDropdown<MonthOption>
        label="Month"
        placeholder="Select month…"
        options={options}
        value={value}
        onChange={handleChange}
        displayKey="label"
        valueKey="id"
        searchable={false}
        triggerClassName="h-10 w-full justify-between font-normal"
      />
    </div>
  )
}
