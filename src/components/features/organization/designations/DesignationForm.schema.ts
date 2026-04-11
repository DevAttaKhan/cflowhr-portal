import { z } from "zod"

export const designationFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be at most 120 characters"),
})

export type DesignationFormValues = z.infer<typeof designationFormSchema>
