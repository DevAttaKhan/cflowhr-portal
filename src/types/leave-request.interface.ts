export type LeaveStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"

export interface LeaveRequestEmployee {
  id: number
  employeeCode: string
  fullName: string
}

export interface LeaveRequestType {
  id: number
  name: string
  code: string
  isPaid: boolean
  requiresApproval: boolean
  minNoticeDays: number
}

export interface LeaveRequestApprover {
  id: number
  fullName: string
  email: string
}

export interface LeaveRequest {
  id: number
  employeeId: number
  leaveTypeId: number
  startDate: string
  endDate: string
  days: number
  halfDay: boolean
  reason: string | null
  attachmentUrl: string | null
  status: LeaveStatus
  approverId: number | null
  approverNote: string | null
  reviewedAt: string | null
  createdAt: string
  updatedAt: string
  employee?: LeaveRequestEmployee
  leaveType?: LeaveRequestType
  approver?: LeaveRequestApprover | null
}

export interface LeaveRequestsListApiResponse {
  data: LeaveRequest[]
}

export interface LeaveRequestsQuery {
  status?: LeaveStatus
  leaveTypeId?: number
  employeeId?: number
  from?: string
  to?: string
}

export interface CreateLeaveRequestPayload {
  employeeId?: number
  leaveTypeId: number
  startDate: string
  endDate: string
  halfDay?: boolean
  reason?: string | null
}

export interface ReviewLeaveRequestPayload {
  approverNote?: string | null
}
