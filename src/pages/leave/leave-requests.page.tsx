import { PagePlaceholder } from "@/components/common/page-placeholder"

export const LeaveRequestsPage = () => (
  <PagePlaceholder
    title="Leave Requests"
    description="All LeaveRequest records across employees. HR and managers can view, approve, or reject requests. Employees see only their own."
    nextSteps={[
      "Filter by status (PENDING/APPROVED/REJECTED/CANCELLED), leave type, department, date range",
      "Table: employee, leave type, start–end date, days, half-day flag, status",
      "Approve/Reject actions with approver note",
      "Approving auto-deducts from LeaveAllocation.usedDays on backend",
      "Attachment preview for supporting documents",
      "Calendar view toggle to see team leave on a month grid",
    ]}
  />
)
