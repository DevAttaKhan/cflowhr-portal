import type { AttendanceRequest } from "@/types/attendance-request.interface"

export type AttendanceRequestSheetMode = null | { type: "create" }

export type CancelAttendanceRequestTarget = {
  id: number
  label: string
  status: AttendanceRequest["status"]
}

export type ReviewAttendanceMode =
  | null
  | { type: "approve" | "reject"; request: AttendanceRequest }
