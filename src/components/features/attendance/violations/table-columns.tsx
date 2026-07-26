import { type ColumnDef } from "@tanstack/react-table"
import { CheckIcon } from "lucide-react"

import { When } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { formatAttendanceDateTime } from "@/lib/attendance/format-dates"
import type { GeoViolation } from "@/types/geo-violation.interface"

export const geoViolationColumns = (
  onReview: (violation: GeoViolation) => void,
  canUpdate: boolean
): ColumnDef<GeoViolation>[] => [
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
    accessorKey: "occurredAt",
    header: "Occurred",
    cell: ({ row }) => formatAttendanceDateTime(row.original.occurredAt),
  },
  {
    accessorKey: "violationType",
    header: "Type",
    cell: ({ row }) => (
      <span className="text-sm">
        {row.original.violationType.replaceAll("_", " ")}
      </span>
    ),
  },
  {
    accessorKey: "action",
    header: "Action",
    cell: ({ row }) => <Badge variant="outline">{row.original.action}</Badge>,
  },
  {
    id: "location",
    header: "Location",
    enableSorting: false,
    cell: ({ row }) => row.original.workLocation?.name ?? "—",
  },
  {
    id: "distance",
    header: "Distance",
    enableSorting: false,
    cell: ({ row }) =>
      row.original.distanceMeters != null
        ? `${Math.round(row.original.distanceMeters)}m`
        : "—",
  },
  {
    accessorKey: "isReviewed",
    header: "Reviewed",
    cell: ({ row }) =>
      row.original.isReviewed ? (
        <Badge variant="secondary">Yes</Badge>
      ) : (
        <Badge variant="destructive">No</Badge>
      ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    meta: { className: "w-12" },
    cell: ({ row }) => (
      <When condition={canUpdate && !row.original.isReviewed}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onReview(row.original)}
              aria-label="Review geo violation"
            >
              <CheckIcon className="size-4" aria-hidden />
              <span className="sr-only">Review</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Mark reviewed</TooltipContent>
        </Tooltip>
      </When>
    ),
  },
]
