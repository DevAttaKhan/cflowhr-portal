import { z } from "zod"

export const editAttendanceFormSchema = z.object({
  status: z.enum([
    "PRESENT",
    "ABSENT",
    "LATE",
    "HALF_DAY",
    "ON_LEAVE",
    "HOLIDAY",
    "WEEKEND",
    "WORK_FROM_HOME",
  ]),
  notes: z
    .string()
    .trim()
    .max(1000, "Notes must be 1000 characters or less")
    .optional()
    .or(z.literal("")),
})

export type EditAttendanceFormValues = z.infer<typeof editAttendanceFormSchema>
