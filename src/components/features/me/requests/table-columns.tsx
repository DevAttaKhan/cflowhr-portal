import { type ColumnDef } from "@tanstack/react-table"
import { MoreHorizontalIcon } from "lucide-react"

import { When } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatAttendanceDate } from "@/lib/attendance/format-dates"
import type { AttendanceRequest } from "@/types/attendance-request.interface"

import type { CancelAttendanceRequestTarget } from "./request.types"

const TYPE_LABELS: Record<AttendanceRequest["requestType"], string> = {
  MISSING_CHECKIN: "Missing check-in",
  MISSING_CHECKOUT: "Missing check-out",
  WRONG_TIME: "Wrong time",
  FULL_DAY_ABSENT: "Wrong absent",
  WORK_FROM_HOME: "WFH",
}

export type AttendanceRequestRowActions = {
  canApprove: boolean
  canCancel: boolean
  currentEmployeeId: number | null
  showEmployee: boolean
}

export const attendanceRequestColumns = (
  onApprove: (request: AttendanceRequest) => void,
  onReject: (request: AttendanceRequest) => void,
  onCancel: (target: CancelAttendanceRequestTarget) => void,
  actions: AttendanceRequestRowActions
): ColumnDef<AttendanceRequest>[] => {
  const columns: ColumnDef<AttendanceRequest>[] = []

  if (actions.showEmployee) {
    columns.push({
      id: "employee",
      accessorFn: (row) => row.employee?.fullName ?? "",
      header: "Employee",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">
            {row.original.employee?.fullName ?? "—"}
          </p>
          <p className="text-muted-foreground font-mono text-xs">
            {row.original.employee?.employeeCode ?? ""}
          </p>
        </div>
      ),
    })
  }

  columns.push(
    {
      accessorKey: "attendanceDate",
      header: "Date",
      cell: ({ row }) => formatAttendanceDate(row.original.attendanceDate),
    },
    {
      accessorKey: "requestType",
      header: "Type",
      cell: ({ row }) => TYPE_LABELS[row.original.requestType],
    },
    {
      accessorKey: "reason",
      header: "Reason",
      enableSorting: false,
      cell: ({ row }) => (
        <span className="text-muted-foreground line-clamp-2 max-w-xs text-sm">
          {row.original.reason}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant="secondary">{row.original.status}</Badge>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      meta: { className: "w-12" },
      cell: ({ row }) => {
        const request = row.original
        const isOwn =
          actions.currentEmployeeId != null &&
          request.employeeId === actions.currentEmployeeId
        const canCancelRow =
          actions.canCancel &&
          isOwn &&
          (request.status === "PENDING" || request.status === "APPROVED")
        const canReview =
          actions.canApprove && request.status === "PENDING"

        if (!canCancelRow && !canReview) {
          return null
        }

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Open request actions"
              >
                <MoreHorizontalIcon className="size-4" aria-hidden />
                <span className="sr-only">Actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <When condition={canReview}>
                <DropdownMenuItem onSelect={() => onApprove(request)}>
                  Approve
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onReject(request)}>
                  Reject
                </DropdownMenuItem>
              </When>
              <When condition={canCancelRow}>
                <DropdownMenuItem
                  onSelect={() =>
                    onCancel({
                      id: request.id,
                      label: `${TYPE_LABELS[request.requestType]} · ${formatAttendanceDate(request.attendanceDate)}`,
                      status: request.status,
                    })
                  }
                >
                  Cancel
                </DropdownMenuItem>
              </When>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    }
  )

  return columns
}
