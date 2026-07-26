import { z } from "zod"

export const roleFormSchema = z.object({
  code: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(
      z
        .string()
        .min(1, "Code is required")
        .max(50, "Code must be 50 characters or fewer")
        .regex(
          /^[A-Z0-9_]+$/,
          "Code may only contain uppercase letters, numbers and underscores"
        )
    ),
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer")
    .optional()
    .or(z.literal("")),
  scope: z.enum([
    "PLATFORM",
    "HR",
    "EMPLOYEE",
    "MANAGER",
    "FINANCE",
    "OPERATIONS",
    "SALES",
    "ENGINEERING",
  ]),
})

export type RoleFormValues = z.infer<typeof roleFormSchema>
