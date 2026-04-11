import { PagePlaceholder } from "@/components/common/page-placeholder"

export const EmployeesListPage = () => (
  <PagePlaceholder
    title="Employees"
    description="Full employee directory for this tenant. Lists all active, inactive, and resigned employees with search, filter by department/designation/status, and pagination."
    nextSteps={[
      "Connect GET /employees endpoint with filters",
      "DataTable with columns: code, name, department, designation, status, join date",
      "Quick actions: view profile, edit, deactivate",
      "Export to CSV/Excel",
    ]}
  />
)
