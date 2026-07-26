import { cn } from "@/lib/utils"
import type { AttendanceStatus } from "@/types/attendance.interface"
import {
  attendanceStatusBadgeClass,
  attendanceStatusLabel,
} from "@/lib/attendance/status-colors"

type AttendanceStatusBadgeProps = {
  status: AttendanceStatus
  className?: string
}

export const AttendanceStatusBadge = ({
  status,
  className,
}: AttendanceStatusBadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
      attendanceStatusBadgeClass(status),
      className
    )}
  >
    {attendanceStatusLabel(status)}
  </span>
)
