import { PagePlaceholder } from "@/components/common/page-placeholder"

export const AttendanceLogPage = () => (
  <PagePlaceholder
    title="Attendance Log"
    description="Daily attendance records for all employees. Each row is one Attendance record with status, check-in/out times (from AttendanceEvent), work minutes, late minutes, and overtime."
    nextSteps={[
      "Date-range picker + employee/department filter",
      "Table columns: employee, date, status, check-in, check-out, break-in, break-out, work mins, late mins",
      "Color-coded status badges: PRESENT, ABSENT, LATE, HALF_DAY, ON_LEAVE",
      "Click row to see full AttendanceEvent detail (location, selfie, GPS accuracy)",
      "Manual entry flow for HR to create/correct a record → sets isManualEntry flag",
      "Bulk approve selected records",
    ]}
  />
)
