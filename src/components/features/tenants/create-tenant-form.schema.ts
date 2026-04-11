import { z } from "zod"

export const TENANT_STATUS_VALUES = [
  "ACTIVE",
  "SUSPENDED",
  "TRIAL",
  "CANCELLED",
] as const

export const createTenantFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(255)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens only (e.g. acme-corp)"
    ),
  status: z.enum(TENANT_STATUS_VALUES),
  // Plain `z.number()` keeps input/output aligned for `zodResolver` (coerce widens input to `unknown` in Zod 4).
  maxEmployees: z
    .number({ error: () => ({ message: "Enter a valid number" }) })
    .int()
    .min(1, "Must be at least 1")
    .max(999_999, "Too large"),
  ownerFullName: z.string().trim().min(1, "Full name is required").max(255),
  ownerEmail: z.string().trim().email("Valid email required").max(255),
  ownerPassword: z.string().min(8, "At least 8 characters").max(255),
  ownerIsActive: z.boolean(),
})

export type CreateTenantFormData = z.infer<typeof createTenantFormSchema>
