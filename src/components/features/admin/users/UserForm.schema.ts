import { z } from "zod"

export const userCreateFormSchema = z.object({
  email: z
    .string()
    .trim()
    .email("A valid email is required")
    .max(255, "Email must be 255 characters or fewer"),
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(150, "Full name must be 150 characters or fewer"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone must be 30 characters or fewer")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((v) => !v || v.length >= 8, {
      message: "Password must be at least 8 characters",
    }),
  roleIds: z.array(z.number().int()),
})

export type UserCreateFormValues = z.infer<typeof userCreateFormSchema>

export const userEditFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(150, "Full name must be 150 characters or fewer"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone must be 30 characters or fewer")
    .optional()
    .or(z.literal("")),
  status: z.enum([
    "PENDING_VERIFICATION",
    "INVITED",
    "ACTIVE",
    "INACTIVE",
    "SUSPENDED",
    "LOCKED",
  ]),
})

export type UserEditFormValues = z.infer<typeof userEditFormSchema>

export const setPasswordFormSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(255),
})

export type SetPasswordFormValues = z.infer<typeof setPasswordFormSchema>
