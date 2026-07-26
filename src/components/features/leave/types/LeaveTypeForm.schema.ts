import { z } from "zod"

export const leaveTypeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(120, "Name must be 120 characters or fewer"),
  code: z
    .string()
    .trim()
    .min(1, "Code is required")
    .max(20, "Code must be 20 characters or fewer"),
  defaultDays: z.number().int().min(0).max(365),
  isPaid: z.boolean(),
  carryForward: z.boolean(),
  maxCarryDays: z.number().int().min(0).max(365),
  requiresApproval: z.boolean(),
  minNoticeDays: z.number().int().min(0).max(365),
  isActive: z.boolean(),
})

export type LeaveTypeFormValues = z.infer<typeof leaveTypeFormSchema>
