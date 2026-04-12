import type { GeoFenceViolationActionApi } from "@/types/work-location.interface"

type ViolationOption = { id: GeoFenceViolationActionApi; label: string }

export const VIOLATION_ACTION_OPTIONS: ViolationOption[] = [
  { id: "BLOCK", label: "Block check-in" },
  { id: "FLAG", label: "Flag for HR review" },
  { id: "WARN", label: "Warn employee, allow" },
]
