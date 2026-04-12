import { z } from "zod"

export const workLocationUpsertSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  address: z.string().max(500).optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  radiusMeters: z.number().int().min(1).max(50_000),
  wifiBssid: z.string().max(32).optional(),
  wifiSsid: z.string().max(120).optional(),
  violationAction: z.enum(["BLOCK", "FLAG", "WARN"]),
  requireSelfie: z.boolean(),
  blockMockGps: z.boolean(),
  minAccuracyMeters: z.number().int().min(1).max(5000),
  isActive: z.boolean(),
})

export type WorkLocationUpsertFormData = z.infer<typeof workLocationUpsertSchema>
