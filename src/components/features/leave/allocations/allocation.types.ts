import type { LeaveAllocation } from "@/types/leave-allocation.interface"

export type LeaveAllocationSheetMode =
  | {
      type: "create"
      employeeId?: number
      leaveTypeId?: number
      defaultDays?: number
    }
  | { type: "edit"; allocation: LeaveAllocation }
