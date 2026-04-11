export interface ShiftTemplate {
  id: number
  tenantId: number
  name: string
  startTime: string
  endTime: string
  breakMinutes: number
  workingDays: number[]
  graceMinutes: number
  overtimeAfterMinutes: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: { employees: number }
}

export interface CreateShiftPayload {
  name: string
  startTime: string
  endTime: string
  breakMinutes?: number
  workingDays: number[]
  graceMinutes?: number
  overtimeAfterMinutes?: number
  isActive?: boolean
}

export interface UpdateShiftPayload {
  name?: string
  startTime?: string
  endTime?: string
  breakMinutes?: number
  workingDays?: number[]
  graceMinutes?: number
  overtimeAfterMinutes?: number
  isActive?: boolean
}
