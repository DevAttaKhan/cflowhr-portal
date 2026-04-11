import { format, parse } from "date-fns"

/** ISO weekday 1 = Mon … 7 = Sun (matches Prisma `ShiftTemplate.workingDays`). */
export const ISO_DAY_SHORT: Record<number, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
}

export const formatWorkingDaysShort = (days: number[]): string => {
  if (!days.length) {
    return "—"
  }
  const sorted = [...new Set(days)].sort((a, b) => a - b)
  return sorted.map((d) => ISO_DAY_SHORT[d] ?? String(d)).join(", ")
}

export const formatShiftTimeLabel = (hm: string): string => {
  if (!hm) {
    return "—"
  }
  try {
    const parsed = parse(hm, "HH:mm", new Date())
    if (Number.isNaN(parsed.getTime())) {
      return hm
    }
    return format(parsed, "h:mm a")
  } catch {
    return hm
  }
}
