import { z } from "zod"

const genderEnum = z.enum(["MALE", "FEMALE", "OTHER"])
const employmentEnum = z.enum([
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERN",
  "PROBATION",
])
const statusEnum = z.enum([
  "ACTIVE",
  "ON_LEAVE",
  "SUSPENDED",
  "RESIGNED",
  "TERMINATED",
  "RETIRED",
])

const optionalEmail = z.union([z.literal(""), z.string().trim().email()])

export const createEmployeeFormSchema = z.object({
  employeeCode: z.string().trim().min(1, "Employee code is required").max(40),
  fullName: z.string().trim().min(1, "Full name is required").max(200),
  gender: genderEnum,
  fatherName: z.string().trim().max(200).optional(),
  cnic: z.string().trim().max(20).optional(),
  personalEmail: optionalEmail,
  workEmail: optionalEmail,
  phone: z.string().trim().max(40).optional(),
  currentAddress: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  province: z.string().trim().max(100).optional(),
  nationality: z.string().trim().max(80).optional(),
  dob: z.string().optional(),
  departmentId: z.number().int().positive("Select a department"),
  designationId: z.number().int().positive("Select a designation"),
  /** `0` = no shift */
  shiftId: z.number().int().min(0),
  employmentType: employmentEnum,
  status: statusEnum,
  joinDate: z.string().min(1, "Join date is required"),
  basicSalary: z
    .number()
    .refine((n) => Number.isFinite(n), "Invalid amount")
    .min(0),
  currency: z.string().trim().min(1).max(8).default("PKR"),
  bankName: z.string().trim().max(120).optional(),
  accountNo: z.string().trim().max(40).optional(),
  iban: z.string().trim().max(50).optional(),
})

/** Form state + resolver input (matches `@hookform/resolvers` + Zod 4 `z.input`). */
export type CreateEmployeeFormValues = z.input<typeof createEmployeeFormSchema>

/** Validated payload after parse (e.g. `currency` default applied). */
export type CreateEmployeeFormOutput = z.output<typeof createEmployeeFormSchema>
