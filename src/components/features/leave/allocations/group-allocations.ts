import type { LeaveAllocation } from "@/types/leave-allocation.interface"
import type { LeaveType } from "@/types/leave-type.interface"

export type EmployeeAllocationRow = {
  employeeId: number
  fullName: string
  employeeCode: string
  byTypeId: Record<number, LeaveAllocation>
  totalAvailable: number
  totalUsed: number
  totalGranted: number
}

export const groupAllocationsByEmployee = (
  allocations: LeaveAllocation[]
): EmployeeAllocationRow[] => {
  const map = new Map<number, EmployeeAllocationRow>()

  for (const allocation of allocations) {
    const existing = map.get(allocation.employeeId)
    if (!existing) {
      map.set(allocation.employeeId, {
        employeeId: allocation.employeeId,
        fullName: allocation.employee?.fullName ?? `Employee #${allocation.employeeId}`,
        employeeCode: allocation.employee?.employeeCode ?? "",
        byTypeId: { [allocation.leaveTypeId]: allocation },
        totalAvailable: allocation.availableDays,
        totalUsed: allocation.usedDays,
        totalGranted: allocation.totalDays + allocation.carriedDays,
      })
      continue
    }
    existing.byTypeId[allocation.leaveTypeId] = allocation
    existing.totalAvailable += allocation.availableDays
    existing.totalUsed += allocation.usedDays
    existing.totalGranted += allocation.totalDays + allocation.carriedDays
  }

  return [...map.values()].sort((a, b) =>
    a.fullName.localeCompare(b.fullName)
  )
}

export const leaveTypesForMatrix = (leaveTypes: LeaveType[]): LeaveType[] =>
  [...leaveTypes].sort((a, b) => a.code.localeCompare(b.code))
