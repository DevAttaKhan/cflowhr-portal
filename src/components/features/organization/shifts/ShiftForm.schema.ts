import { z } from "zod"

const HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/

/** Browsers may return "9:00" instead of "09:00" from `type="time"`. */
const normalizeHhMm = (raw: string): string => {
  const trimmed = raw.trim()
  const [hPart, mPart] = trimmed.split(":")
  if (hPart === undefined || mPart === undefined) {
    return trimmed
  }
  const h = hPart.padStart(2, "0")
  const m = mPart.slice(0, 2).padStart(2, "0")
  return `${h}:${m}`
}

const timeField = (label: string) =>
  z
    .string()
    .transform((s) => normalizeHhMm(s))
    .pipe(
      z.string().regex(HH_MM, `Use 24-hour time for ${label} (e.g. 09:00)`),
    )

/** `valueAsNumber` yields `number`; empty inputs can be `NaN` — reject those. */
const intMinutes = (max: number, minMsg?: string) =>
  z
    .number()
    .refine((n) => Number.isFinite(n), { message: "Must be a number" })
    .int()
    .min(0, minMsg ?? "Cannot be negative")
    .max(max, "Too large")

export const shiftFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  startTime: timeField("start"),
  endTime: timeField("end"),
  breakMinutes: intMinutes(24 * 60, "Cannot be negative"),
  workingDays: z
    .array(z.number().int().min(1).max(7))
    .min(1, "Select at least one working day")
    .refine(
      (days) => new Set(days).size === days.length,
      "Each weekday can only be selected once",
    ),
  graceMinutes: intMinutes(24 * 60),
  overtimeAfterMinutes: intMinutes(24 * 60),
  isActive: z.boolean(),
})

export type ShiftFormValues = z.infer<typeof shiftFormSchema>
