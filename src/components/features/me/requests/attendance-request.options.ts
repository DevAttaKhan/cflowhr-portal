import type {
  AttendanceRequestStatus,
  AttendanceRequestType,
} from "@/types/attendance-request.interface"

export type AttendanceRequestStatusFilterOption = {
  id: AttendanceRequestStatus | ""
  label: string
}

export const ATTENDANCE_REQUEST_STATUS_FILTER_OPTIONS: AttendanceRequestStatusFilterOption[] =
  [
    { id: "", label: "All statuses" },
    { id: "PENDING", label: "Pending" },
    { id: "APPROVED", label: "Approved" },
    { id: "REJECTED", label: "Rejected" },
    { id: "CANCELLED", label: "Cancelled" },
  ]

export type AttendanceRequestTypeOption = {
  id: AttendanceRequestType
  label: string
}

export const ATTENDANCE_REQUEST_TYPE_OPTIONS: AttendanceRequestTypeOption[] = [
  { id: "MISSING_CHECKIN", label: "Missing check-in" },
  { id: "MISSING_CHECKOUT", label: "Missing check-out" },
  { id: "WRONG_TIME", label: "Wrong time" },
  { id: "FULL_DAY_ABSENT", label: "Marked absent incorrectly" },
  { id: "WORK_FROM_HOME", label: "Work from home" },
]
