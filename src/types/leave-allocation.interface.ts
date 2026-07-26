export interface LeaveAllocationEmployee {
  id: number
  employeeCode: string
  fullName: string
}

export interface LeaveAllocationType {
  id: number
  name: string
  code: string
  isPaid: boolean
  requiresApproval: boolean
}

export interface LeaveAllocation {
  id: number
  employeeId: number
  leaveTypeId: number
  year: number
  totalDays: number
  usedDays: number
  carriedDays: number
  availableDays: number
  createdAt: string
  updatedAt: string
  employee?: LeaveAllocationEmployee
  leaveType?: LeaveAllocationType
}

export interface LeaveAllocationsListApiResponse {
  data: LeaveAllocation[]
}

export interface LeaveAllocationsQuery {
  year?: number
  employeeId?: number
  leaveTypeId?: number
}

export interface UpsertLeaveAllocationPayload {
  employeeId: number
  leaveTypeId: number
  year: number
  totalDays: number
  carriedDays?: number
}

export interface UpdateLeaveAllocationPayload {
  totalDays?: number
  carriedDays?: number
}

export interface BulkAllocatePayload {
  year: number
}

export interface BulkAllocateResult {
  created: number
  skipped: number
}
