import { z } from "zod"

export const departmentFormSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),
  code: z
    .string()
    .max(10, "Code must be 10 characters or fewer")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .max(500, "Description must be 500 characters or fewer")
    .optional()
    .or(z.literal("")),
  isActive: z.boolean(),
})

export type DepartmentFormValues = z.infer<typeof departmentFormSchema>
