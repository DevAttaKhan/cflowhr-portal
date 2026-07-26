import type { AttendanceStatus } from "@/types/attendance.interface"

/** Tailwind-friendly class tokens + hex fills for charts. */
export const ATTENDANCE_STATUS_COLORS: Record<
  AttendanceStatus,
  { badge: string; fill: string; label: string }
> = {
  PRESENT: {
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
    fill: "#10b981",
    label: "Present",
  },
  LATE: {
    badge: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    fill: "#f59e0b",
    label: "Late",
  },
  ABSENT: {
    badge: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
    fill: "#ef4444",
    label: "Absent",
  },
  ON_LEAVE: {
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
    fill: "#3b82f6",
    label: "On leave",
  },
  WEEKEND: {
    badge: "bg-muted text-muted-foreground",
    fill: "#94a3b8",
    label: "Weekend",
  },
  HOLIDAY: {
    badge: "bg-muted text-muted-foreground",
    fill: "#64748b",
    label: "Holiday",
  },
  WORK_FROM_HOME: {
    badge: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
    fill: "#14b8a6",
    label: "Work from home",
  },
  HALF_DAY: {
    badge: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200",
    fill: "#a855f7",
    label: "Half day",
  },
}

export const attendanceStatusFill = (status: AttendanceStatus): string =>
  ATTENDANCE_STATUS_COLORS[status]?.fill ?? "#94a3b8"

export const attendanceStatusBadgeClass = (status: AttendanceStatus): string =>
  ATTENDANCE_STATUS_COLORS[status]?.badge ?? "bg-muted text-muted-foreground"

export const attendanceStatusLabel = (status: AttendanceStatus): string =>
  ATTENDANCE_STATUS_COLORS[status]?.label ?? status.replaceAll("_", " ")
