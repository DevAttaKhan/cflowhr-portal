import { PagePlaceholder } from "@/components/common/page-placeholder"

export const LeaveTypesPage = () => (
  <PagePlaceholder
    title="Leave Types"
    description="Manage this tenant's leave type configuration (TenantLeaveType model). Controls which leave types exist, default days, carry-forward rules, and approval requirements."
    nextSteps={[
      "Table: code, name, default days, paid, carry-forward, max carry days, requires approval, min notice",
      "Create / edit leave type form",
      "Toggle isActive to disable a leave type without deleting it",
      "Warning if disabling a type that has pending requests",
    ]}
  />
)
