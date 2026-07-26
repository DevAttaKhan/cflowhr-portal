import { z } from "zod"

export const attendanceRequestFormSchema = z.object({
  attendanceDate: z.string().min(1, "Date is required"),
  requestType: z.enum([
    "MISSING_CHECKIN",
    "MISSING_CHECKOUT",
    "WRONG_TIME",
    "FULL_DAY_ABSENT",
    "WORK_FROM_HOME",
  ]),
  requestedCheckIn: z.string().optional().or(z.literal("")),
  requestedCheckOut: z.string().optional().or(z.literal("")),
  reason: z.string().trim().min(1, "Reason is required").max(2000),
  supportingDoc: z.string().optional().or(z.literal("")),
})

export type AttendanceRequestFormValues = z.infer<
  typeof attendanceRequestFormSchema
>
