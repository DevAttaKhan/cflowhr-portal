import { type ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { Link } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Employee } from "@/types/employee.interface"

const statusVariant = (
  status: string,
): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case "ACTIVE":
      return "default"
    case "ON_LEAVE":
      return "secondary"
    case "SUSPENDED":
      return "destructive"
    default:
      return "outline"
  }
}

export const employeeListColumns = (): ColumnDef<Employee>[] => [
  {
    accessorKey: "employeeCode",
    header: "Code",
    enableSorting: true,
    meta: { className: "w-[100px] font-mono text-xs" },
  },
  {
    accessorKey: "fullName",
    header: "Name",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="font-medium">{row.original.fullName}</span>
    ),
  },
  {
    id: "department",
    header: "Department",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {row.original.department.name}
      </span>
    ),
  },
  {
    id: "designation",
    header: "Designation",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {row.original.designation.title}
      </span>
    ),
  },
  {
    id: "shift",
    header: "Shift",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {row.original.shift?.name ?? "—"}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: true,
    meta: { className: "w-[120px]" },
    cell: ({ row }) => (
      <Badge variant={statusVariant(row.original.status)}>
        {row.original.status.replace(/_/g, " ")}
      </Badge>
    ),
  },
  {
    accessorKey: "joinDate",
    header: "Joined",
    enableSorting: true,
    meta: { className: "w-[120px]" },
    cell: ({ row }) => {
      try {
        return (
          <span className="text-muted-foreground text-sm tabular-nums">
            {format(new Date(row.original.joinDate), "MMM d, yyyy")}
          </span>
        )
      } catch {
        return row.original.joinDate
      }
    },
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    meta: { className: "w-[88px]" },
    cell: ({ row }) => (
      <Button variant="ghost" size="sm" className="h-8" asChild>
        <Link to={`/employees/${row.original.id}`}>View</Link>
      </Button>
    ),
  },
]
