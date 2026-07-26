export interface LeaveType {
  id: number
  name: string
  code: string
  defaultDays: number
  isPaid: boolean
  carryForward: boolean
  maxCarryDays: number
  requiresApproval: boolean
  minNoticeDays: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: { allocations: number; requests: number }
}

export interface LeaveTypesListApiResponse {
  data: LeaveType[]
}

export interface UpsertLeaveTypePayload {
  name: string
  code: string
  defaultDays?: number
  isPaid?: boolean
  carryForward?: boolean
  maxCarryDays?: number
  requiresApproval?: boolean
  minNoticeDays?: number
  isActive?: boolean
}

export type UpdateLeaveTypePayload = Partial<UpsertLeaveTypePayload>
