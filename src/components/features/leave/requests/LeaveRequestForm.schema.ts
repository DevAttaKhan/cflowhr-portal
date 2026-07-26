import { z } from "zod"

export const leaveRequestFormSchema = z
  .object({
    employeeId: z.number().int().positive().optional(),
    leaveTypeId: z.number().int().positive("Select a leave type"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    halfDay: z.boolean(),
    reason: z.string().trim().max(1000).optional().or(z.literal("")),
  })
  .superRefine((values, ctx) => {
    if (values.endDate < values.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be on or after start date",
      })
    }
    if (values.halfDay && values.startDate !== values.endDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Half-day leave must be a single day",
      })
    }
  })

export type LeaveRequestFormValues = z.infer<typeof leaveRequestFormSchema>

export const reviewLeaveFormSchema = z.object({
  approverNote: z.string().trim().max(1000).optional().or(z.literal("")),
})

export type ReviewLeaveFormValues = z.infer<typeof reviewLeaveFormSchema>
