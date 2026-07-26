import { type ColumnDef } from "@tanstack/react-table"
import { format, parseISO } from "date-fns"
import { CheckIcon, MoreVerticalIcon, XIcon } from "lucide-react"

import { When } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { LeaveRequest, LeaveStatus } from "@/types/leave-request.interface"

import type { CancelLeaveTarget } from "./request.types"

const statusVariant = (
  status: LeaveStatus
): "default" | "secondary" | "destructive" | "outline" => {
  if (status === "APPROVED") {
    return "default"
  }
  if (status === "PENDING") {
    return "secondary"
  }
  if (status === "REJECTED") {
    return "destructive"
  }
  return "outline"
}

const formatDate = (value: string) => {
  try {
    return format(parseISO(value.slice(0, 10)), "dd MMM yyyy")
  } catch {
    return value
  }
}

export type LeaveRequestRowActions = {
  canApprove: boolean
  canCancel: boolean
  currentEmployeeId: number | null
}

export const leaveRequestColumns = (
  onApprove: (request: LeaveRequest) => void,
  onReject: (request: LeaveRequest) => void,
  onCancel: (target: CancelLeaveTarget) => void,
  actions: LeaveRequestRowActions
): ColumnDef<LeaveRequest>[] => [
  {
    id: "employee",
    accessorFn: (row) => row.employee?.fullName ?? "",
    header: "Employee",
    cell: ({ row }) => (
      <div>
        <div className="font-medium">
          {row.original.employee?.fullName ?? "—"}
        </div>
        <div className="text-muted-foreground font-mono text-xs">
          {row.original.employee?.employeeCode ?? ""}
        </div>
      </div>
    ),
  },
  {
    id: "leaveType",
    accessorFn: (row) => row.leaveType?.code ?? "",
    header: "Type",
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-mono text-xs">
        {row.original.leaveType?.code ?? "—"}
      </Badge>
    ),
  },
  {
    id: "dates",
    header: "Dates",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-sm">
        {formatDate(row.original.startDate)}
        {" → "}
        {formatDate(row.original.endDate)}
        <When condition={row.original.halfDay}>
          <span className="text-muted-foreground"> (half)</span>
        </When>
      </span>
    ),
  },
  {
    accessorKey: "days",
    header: "Days",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={statusVariant(row.original.status)}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    cell: ({ row }) => {
      const request = row.original
      const isOwner =
        actions.currentEmployeeId != null &&
        actions.currentEmployeeId === request.employeeId
      const showApprove =
        actions.canApprove && request.status === "PENDING"
      const showCancel =
        (request.status === "PENDING" && (isOwner || actions.canCancel)) ||
        (request.status === "APPROVED" && actions.canCancel)

      if (!showApprove && !showCancel) {
        return null
      }

      return (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Leave request actions"
              >
                <MoreVerticalIcon className="size-4" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <When condition={showApprove}>
                <DropdownMenuItem onSelect={() => onApprove(request)}>
                  <CheckIcon className="size-4" aria-hidden />
                  Approve
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onReject(request)}>
                  <XIcon className="size-4" aria-hidden />
                  Reject
                </DropdownMenuItem>
              </When>
              <When condition={showCancel}>
                <DropdownMenuItem
                  onSelect={() =>
                    onCancel({
                      id: request.id,
                      label: `${request.employee?.fullName ?? "Request"} (${request.leaveType?.code ?? ""})`,
                      status: request.status,
                    })
                  }
                >
                  Cancel request
                </DropdownMenuItem>
              </When>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
