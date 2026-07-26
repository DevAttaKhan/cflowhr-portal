import { format, parseISO } from "date-fns"
import { type ColumnDef } from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import type { AdminUser } from "@/types/user.interface"

import { UserTableRowActions } from "./UserTableRowActions"
import type { UserDeleteTarget } from "./user.types"

const formatDate = (value: string | null): string => {
  if (!value) {
    return "—"
  }
  try {
    return format(parseISO(value), "dd MMM yyyy")
  } catch {
    return "—"
  }
}

const activeRoles = (user: AdminUser) =>
  user.userRoles.filter((m) => m.status === "ACTIVE")

export const userListColumns = (
  currentUserId: number | undefined,
  onEdit: (user: AdminUser) => void,
  onPassword: (user: AdminUser) => void,
  onRoles: (user: AdminUser) => void,
  onLinkEmployee: (user: AdminUser) => void,
  onDelete: (target: UserDeleteTarget) => void,
  abilities: { canUpdate: boolean; canDelete: boolean }
): ColumnDef<AdminUser>[] => [
  {
    accessorKey: "fullName",
    header: "Name",
    enableSorting: true,
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{row.original.fullName}</span>
        <span className="text-muted-foreground text-xs">
          {row.original.email}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: true,
    cell: ({ row }) => (
      <Badge variant="secondary" className="text-xs">
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: "roles",
    header: "Roles",
    enableSorting: false,
    cell: ({ row }) => {
      const roles = activeRoles(row.original)
      if (roles.length === 0) {
        return <span className="text-muted-foreground text-sm">—</span>
      }
      return (
        <div className="flex flex-wrap gap-1">
          {roles.map((m) => (
            <Badge key={m.id} variant="outline" className="text-xs">
              {m.role.name}
            </Badge>
          ))}
        </div>
      )
    },
  },
  {
    id: "employee",
    header: "Employee",
    enableSorting: false,
    cell: ({ row }) => {
      const emp = row.original.employee
      if (!emp) {
        return <span className="text-muted-foreground text-sm">—</span>
      }
      return (
        <span className="text-sm">
          {emp.fullName}{" "}
          <span className="text-muted-foreground font-mono text-xs">
            ({emp.employeeCode})
          </span>
        </span>
      )
    },
  },
  {
    accessorKey: "lastLoginAt",
    header: "Last login",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {formatDate(row.original.lastLoginAt)}
      </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {formatDate(row.original.createdAt)}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    meta: { className: "w-[56px]" },
    cell: ({ row }) => {
      const user = row.original
      return (
        <UserTableRowActions
          user={user}
          isSelf={currentUserId === user.id}
          canUpdate={abilities.canUpdate}
          canDelete={abilities.canDelete}
          onEdit={onEdit}
          onPassword={onPassword}
          onRoles={onRoles}
          onLinkEmployee={onLinkEmployee}
          onDelete={onDelete}
        />
      )
    },
  },
]
