import { type ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"

import type { Employee, EmploymentTypeApi } from "@/types/employee.interface"

import { EMPLOYMENT_TYPE_OPTIONS } from "./CreateEmployeeForm.options"
import { EmployeeTableRowActions } from "./EmployeeTableRowActions"
import { EmployeeTableStatusCell } from "./EmployeeTableStatusCell"

const employmentTypeLabel = (type: EmploymentTypeApi): string => {
  const found = EMPLOYMENT_TYPE_OPTIONS.find((o) => o.value === type)
  return found?.label ?? type.replace(/_/g, " ")
}

export const employeeListColumns = (options: {
  canUpdateEmployee: boolean
  canCreateUser: boolean
  onCreateAccount: (employee: Employee) => void
}): ColumnDef<Employee>[] => [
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
    accessorKey: "employmentType",
    header: "Employment type",
    enableSorting: false,
    meta: { className: "min-w-[120px]" },
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {employmentTypeLabel(row.original.employmentType)}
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
    meta: { className: "w-[min(200px,28vw)]" },
    cell: ({ row }) => (
      <EmployeeTableStatusCell employee={row.original} />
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
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    meta: { className: "w-[56px]" },
    cell: ({ row }) => (
      <EmployeeTableRowActions
        employee={row.original}
        canUpdateEmployee={options.canUpdateEmployee}
        canCreateUser={options.canCreateUser}
        onCreateAccount={options.onCreateAccount}
      />
    ),
  },
]
