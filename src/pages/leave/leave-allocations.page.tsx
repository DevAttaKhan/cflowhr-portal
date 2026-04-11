import { PagePlaceholder } from "@/components/common/page-placeholder"

export const LeaveAllocationsPage = () => (
  <PagePlaceholder
    title="Leave Allocations"
    description="Annual leave balances per employee per leave type (LeaveAllocation model). HR can view and manually adjust allocations for a given year."
    nextSteps={[
      "Year selector to switch between allocation cycles",
      "Table: employee, leave type, total days, used days, carried days, available (computed)",
      "Inline edit to adjust totalDays or carriedDays",
      "Bulk allocate: assign default days from TenantLeaveType.defaultDays to all active employees",
      "Export allocation summary per department",
    ]}
  />
)
