import type { AttendanceStatus } from "@/types/attendance.interface"

export type MonthChartStatus = AttendanceStatus | "UPCOMING"

/** Softer chart fills — readable without neon or muddy gray. */
export const MONTH_CHART_FILLS: Record<MonthChartStatus, string> = {
  PRESENT: "#5f9e7c",
  LATE: "#c9a04c",
  ABSENT: "#c5756e",
  ON_LEAVE: "#6d8fad",
  WEEKEND: "#b7b3ab",
  HOLIDAY: "#a8a49c",
  WORK_FROM_HOME: "#5f9e7c",
  HALF_DAY: "#7a9e8a",
  UPCOMING: "#d9d5ce",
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
