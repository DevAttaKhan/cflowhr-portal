import type { AttendanceStatus } from "@/types/attendance.interface"

export type MonthChartStatus = AttendanceStatus | "UPCOMING"

/** Vibrant chart fills for monthly day bars. */
export const MONTH_CHART_FILLS: Record<MonthChartStatus, string> = {
  PRESENT: "#10b981",
  LATE: "#f59e0b",
  ABSENT: "#ef4444",
  ON_LEAVE: "#3b82f6",
  WEEKEND: "#94a3b8",
  HOLIDAY: "#64748b",
  WORK_FROM_HOME: "#14b8a6",
  HALF_DAY: "#8b5cf6",
  UPCOMING: "#e2e8f0",
}

export const MONTH_CHART_LABELS: Record<MonthChartStatus, string> = {
  PRESENT: "On time",
  LATE: "Late",
  ABSENT: "Absent",
  ON_LEAVE: "Leave",
  WEEKEND: "Weekend",
  HOLIDAY: "Holiday",
  WORK_FROM_HOME: "WFH",
  HALF_DAY: "Half day",
  UPCOMING: "Upcoming",
}

/** Minimum visual hours so zero-hour statuses still show a bar. */
export const monthChartMinHours = (status: MonthChartStatus): number => {
  switch (status) {
    case "ABSENT":
      return 0.7
    case "ON_LEAVE":
      return 0.55
    case "WEEKEND":
    case "HOLIDAY":
      return 0.4
    case "UPCOMING":
      return 0.25
    default:
      return 0
  }
}

export const monthChartFill = (status: MonthChartStatus): string =>
  MONTH_CHART_FILLS[status] ?? MONTH_CHART_FILLS.UPCOMING
