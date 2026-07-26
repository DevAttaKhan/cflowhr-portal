import type { AttendanceStatus } from "@/types/attendance.interface"

export type AttendanceStatusFilterOption = {
  id: AttendanceStatus | ""
  label: string
}

export const ATTENDANCE_STATUS_FILTER_OPTIONS: AttendanceStatusFilterOption[] = [
  { id: "", label: "All statuses" },
  { id: "PRESENT", label: "Present" },
  { id: "LATE", label: "Late" },
  { id: "ABSENT", label: "Absent" },
  { id: "HALF_DAY", label: "Half day" },
  { id: "ON_LEAVE", label: "On leave" },
  { id: "WORK_FROM_HOME", label: "Work from home" },
  { id: "WEEKEND", label: "Weekend" },
  { id: "HOLIDAY", label: "Holiday" },
]

export type AttendanceStatusOption = {
  id: AttendanceStatus
  label: string
}

export const ATTENDANCE_STATUS_EDIT_OPTIONS: AttendanceStatusOption[] = [
  { id: "PRESENT", label: "Present" },
  { id: "LATE", label: "Late" },
  { id: "ABSENT", label: "Absent" },
  { id: "HALF_DAY", label: "Half day" },
  { id: "ON_LEAVE", label: "On leave" },
  { id: "WORK_FROM_HOME", label: "Work from home" },
  { id: "WEEKEND", label: "Weekend" },
  { id: "HOLIDAY", label: "Holiday" },
]
