import { PagePlaceholder } from "@/components/common/page-placeholder"

export const EmployeeDetailPage = () => (
  <PagePlaceholder
    title="Employee Profile"
    description="Full profile view for a single employee. Tabbed layout showing personal info, employment history, attendance summary, leave balances, and assigned work locations."
    nextSteps={[
      "Fetch employee by :id from GET /employees/:id",
      "Tab: Personal — identity, contact, address fields",
      "Tab: Employment — department, designation, shift, status timeline",
      "Tab: Attendance — monthly summary, late/overtime stats",
      "Tab: Leave — allocation balances per leave type",
      "Tab: Work Locations — assigned locations with isPrimary flag",
    ]}
  />
)
