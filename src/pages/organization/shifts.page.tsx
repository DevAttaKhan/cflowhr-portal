import { PagePlaceholder } from "@/components/common/page-placeholder"

export const ShiftsPage = () => (
  <PagePlaceholder
    title="Shift Templates"
    description="Define work shifts (ShiftTemplate model). Each shift sets start/end time, break minutes, working days, grace period, and overtime threshold. Employees are assigned to one shift."
    nextSteps={[
      "Card or table view of all shifts with key stats",
      "Create/edit form: name, start time, end time, break minutes, working days (multi-select Mon–Sun), grace minutes, overtime after minutes",
      "Show employee count assigned to each shift",
      "Toggle isActive — deactivation prompts reassignment of affected employees",
    ]}
  />
)
