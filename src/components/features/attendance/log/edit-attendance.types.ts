import type { Attendance } from "@/types/attendance.interface"

export type EditAttendanceSheetMode = {
  type: "edit"
  attendance: Attendance
}
