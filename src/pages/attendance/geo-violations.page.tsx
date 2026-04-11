import { PagePlaceholder } from "@/components/common/page-placeholder"

export const GeoViolationsPage = () => (
  <PagePlaceholder
    title="Geo-Fence Violations"
    description="Log of all GeoFenceViolation records — employees who checked in outside the allowed radius, used mock GPS, or failed WiFi verification."
    nextSteps={[
      "Table: employee, date, violation type, action taken (BLOCK/FLAG/WARN), distance from fence, mock GPS flag",
      "Filter: unreviewed only, by violation type, by work location",
      "Map preview showing fence centre vs actual check-in coordinates",
      "HR review flow: mark as reviewed with optional note (sets isReviewed, reviewedBy, reviewNote)",
      "Link to parent AttendanceEvent for full context",
    ]}
  />
)
