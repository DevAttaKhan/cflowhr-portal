import { PagePlaceholder } from "@/components/common/page-placeholder"

export const WorkLocationsPage = () => (
  <PagePlaceholder
    title="Work Locations"
    description="Manage geo-fenced work locations (WorkLocation model). Each location has GPS coordinates, an allowed radius, optional WiFi BSSID fallback, and violation policy."
    nextSteps={[
      "Map view with location pins and radius circles",
      "Create/edit form: name, address, lat/lng (map picker), radius, WiFi BSSID/SSID, violation action, min GPS accuracy",
      "Policy toggles: requireSelfie, blockMockGps",
      "Assign / unassign employees to a location (EmployeeWorkLocation)",
      "Set isPrimary flag per employee-location pair",
    ]}
  />
)
