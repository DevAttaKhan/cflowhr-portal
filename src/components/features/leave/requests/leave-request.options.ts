import type { LeaveStatus } from "@/types/leave-request.interface"

export type LeaveStatusFilterOption = {
  id: LeaveStatus | ""
  label: string
}

export const LEAVE_STATUS_FILTER_OPTIONS: LeaveStatusFilterOption[] = [
  { id: "", label: "All statuses" },
  { id: "PENDING", label: "Pending" },
  { id: "APPROVED", label: "Approved" },
  { id: "REJECTED", label: "Rejected" },
  { id: "CANCELLED", label: "Cancelled" },
]
