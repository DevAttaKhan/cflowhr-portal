import { type ColumnDef } from "@tanstack/react-table"
import { PencilIcon } from "lucide-react"

import { When } from "@/components/common"
import { AttendanceStatusBadge } from "@/components/features/attendance/AttendanceStatusBadge"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { formatAttendanceDate, formatAttendanceTime } from "@/lib/attendance/format-dates"
import { formatMinutesClock } from "@/lib/attendance/format-minutes"
import type { Attendance } from "@/types/attendance.interface"

export const attendanceLogColumns = (
  onEdit: (attendance: Attendance) => void,
  canUpdate: boolean
): ColumnDef<Attendance>[] => [
  {
    id: "employee",
    accessorFn: (row) => row.employee?.fullName ?? "",
    header: "Employee",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.employee?.fullName ?? "—"}</p>
        <p className="text-muted-foreground font-mono text-xs">
          {row.original.employee?.employeeCode ?? ""}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => formatAttendanceDate(row.original.date),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <AttendanceStatusBadge status={row.original.status} />,
  },
  {
    id: "checkIn",
    header: "Check in",
    enableSorting: false,
    cell: ({ row }) => formatAttendanceTime(row.original.checkIn?.timestamp),
  },
  {
    id: "checkOut",
    header: "Check out",
    enableSorting: false,
    cell: ({ row }) => formatAttendanceTime(row.original.checkOut?.timestamp),
  },
  {
    accessorKey: "workMinutes",
    header: "Worked",
    cell: ({ row }) => formatMinutesClock(row.original.workMinutes),
  },
  {
    accessorKey: "lateMinutes",
    header: "Late",
    cell: ({ row }) =>
      row.original.lateMinutes > 0 ? `${row.original.lateMinutes}m` : "—",
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    meta: { className: "w-12" },
    cell: ({ row }) => (
      <When condition={canUpdate}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onEdit(row.original)}
              aria-label={`Edit attendance for ${row.original.employee?.fullName ?? "employee"}`}
            >
              <PencilIcon className="size-4" aria-hidden />
              <span className="sr-only">Edit</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Edit</TooltipContent>
        </Tooltip>
      </When>
    ),
  },
]
