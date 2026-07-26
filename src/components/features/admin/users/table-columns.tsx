import { format, parseISO } from "date-fns"
import { type ColumnDef } from "@tanstack/react-table"
import {
  KeyRoundIcon,
  LinkIcon,
  PencilIcon,
  ShieldIcon,
  Trash2Icon,
} from "lucide-react"

import { When } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { AdminUser } from "@/types/user.interface"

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
    meta: { className: "w-[160px]" },
    cell: ({ row }) => {
      const user = row.original
      const isSelf = currentUserId === user.id
      const { canUpdate, canDelete } = abilities

      if (!canUpdate && !canDelete) {
        return null
      }

      return (
        <div className="flex items-center justify-end gap-1">
          <When condition={canUpdate}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  type="button"
                  onClick={() => onEdit(user)}
                  aria-label={`Edit ${user.fullName}`}
                >
                  <PencilIcon className="size-3.5" aria-hidden />
                  <span className="sr-only">Edit</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  type="button"
                  onClick={() => onRoles(user)}
                  aria-label={`Manage roles for ${user.fullName}`}
                >
                  <ShieldIcon className="size-3.5" aria-hidden />
                  <span className="sr-only">Roles</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Roles</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  type="button"
                  onClick={() => onPassword(user)}
                  aria-label={`Set password for ${user.fullName}`}
                >
                  <KeyRoundIcon className="size-3.5" aria-hidden />
                  <span className="sr-only">Set password</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Set password</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  type="button"
                  onClick={() => onLinkEmployee(user)}
                  aria-label={`Link employee for ${user.fullName}`}
                >
                  <LinkIcon className="size-3.5" aria-hidden />
                  <span className="sr-only">Link employee</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Link employee</TooltipContent>
            </Tooltip>
          </When>

          <When condition={canDelete}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  type="button"
                  disabled={isSelf}
                  onClick={() =>
                    onDelete({
                      id: user.id,
                      email: user.email,
                      fullName: user.fullName,
                    })
                  }
                  aria-label={`Delete ${user.fullName}`}
                >
                  <Trash2Icon className="size-3.5" aria-hidden />
                  <span className="sr-only">Delete</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isSelf ? "You cannot delete your own account" : "Delete"}
              </TooltipContent>
            </Tooltip>
          </When>
        </div>
      )
    },
  },
]
