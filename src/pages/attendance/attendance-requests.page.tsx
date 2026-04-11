import { PagePlaceholder } from "@/components/common/page-placeholder"

export const AttendanceRequestsPage = () => (
  <PagePlaceholder
    title="Attendance Requests"
    description="Employee regularization requests (AttendanceRequest model). Employees raise these when they have a missing check-in, missing check-out, or wrong times recorded."
    nextSteps={[
      "Filter by status: PENDING | APPROVED | REJECTED",
      "Table: employee, date, request type, requested check-in/out, reason, submitted at",
      "Detail drawer: show original record vs requested correction, supporting doc link",
      "Approve action: applies requestedCheckIn/Out to the Attendance record",
      "Reject action: requires reviewer note",
      "Badge count on sidebar for pending requests",
    ]}
  />
)
