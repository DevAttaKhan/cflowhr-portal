import { PagePlaceholder } from "@/components/common/page-placeholder"

export const DepartmentsPage = () => (
  <PagePlaceholder
    title="Departments"
    description="Manage the tenant's departments (Department model). Each department has a name, short code, and optional description. Employees are assigned to one department."
    nextSteps={[
      "Table with employee count per department",
      "Create / edit / deactivate department",
      "Prevent deletion if employees are still assigned — show count warning",
    ]}
  />
)
