import type { LocationVerificationStatus } from "@/types/attendance.interface"

export type GeoReviewedFilterId = "all" | "open" | "done"

export type GeoReviewedFilterOption = {
  id: GeoReviewedFilterId
  label: string
}

export const GEO_REVIEWED_FILTER_OPTIONS: GeoReviewedFilterOption[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Unreviewed" },
  { id: "done", label: "Reviewed" },
]

export type GeoViolationTypeFilterOption = {
  id: LocationVerificationStatus | ""
  label: string
}

export const GEO_VIOLATION_TYPE_FILTER_OPTIONS: GeoViolationTypeFilterOption[] =
  [
    { id: "", label: "All types" },
    { id: "OUTSIDE_FENCE", label: "Outside fence" },
    { id: "MOCK_GPS_DETECTED", label: "Mock GPS" },
    { id: "LOW_ACCURACY", label: "Low accuracy" },
    { id: "UNVERIFIED", label: "Unverified" },
    { id: "WIFI_VERIFIED", label: "Wi‑Fi verified" },
    { id: "VERIFIED", label: "Verified" },
  ]
