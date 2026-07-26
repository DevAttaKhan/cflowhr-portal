import { z } from "zod"

export const leaveAllocationFormSchema = z.object({
  employeeId: z.number().int().positive("Select an employee"),
  leaveTypeId: z.number().int().positive("Select a leave type"),
  year: z.number().int().min(2000).max(2100),
  totalDays: z.number().min(0).max(9999),
  carriedDays: z.number().min(0).max(9999),
})

export type LeaveAllocationFormValues = z.infer<typeof leaveAllocationFormSchema>
