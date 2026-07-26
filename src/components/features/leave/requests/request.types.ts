import type { LeaveRequest } from "@/types/leave-request.interface"

export type LeaveRequestSheetMode = { type: "create" }

export type ReviewLeaveMode =
  | { type: "approve"; request: LeaveRequest }
  | { type: "reject"; request: LeaveRequest }

export type CancelLeaveTarget = {
  id: number
  label: string
  status: LeaveRequest["status"]
}
