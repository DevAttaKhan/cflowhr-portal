import { PagePlaceholder } from "@/components/common/page-placeholder"

export const EditEmployeePage = () => (
  <PagePlaceholder
    title="Edit Employee"
    description="Edit an existing employee's details. Same tabbed/step structure as creation but pre-filled with current data. Sensitive fields (CNIC, salary) may require elevated permissions."
    nextSteps={[
      "Pre-fill form from GET /employees/:id",
      "Patch changed fields via PATCH /employees/:id",
      "Handle status changes: ACTIVE → RESIGNED with exit reason and last working day",
      "Salary change creates a SalaryRevision record on the backend",
    ]}
  />
)
