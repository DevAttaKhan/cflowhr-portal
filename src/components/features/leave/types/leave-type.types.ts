import type { LeaveType } from "@/types/leave-type.interface"

export type LeaveTypeSheetMode =
  | { type: "create" }
  | { type: "edit"; leaveType: LeaveType }

export type LeaveTypeDeleteTarget = { id: number; name: string }
