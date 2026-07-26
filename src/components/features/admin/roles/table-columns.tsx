import { type ColumnDef } from "@tanstack/react-table"
import { KeyRoundIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { When } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { Role } from "@/types/role.interface"

import type { RoleDeleteTarget } from "./role.types"

export const roleColumns = (
  onEdit: (role: Role) => void,
  onPermissions: (role: Role) => void,
  onDelete: (target: RoleDeleteTarget) => void,
  abilities: { canUpdate: boolean; canDelete: boolean }
): ColumnDef<Role>[] => [
  {
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{row.original.name}</span>
        <span className="text-muted-foreground font-mono text-xs">
          {row.original.code}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "scope",
    header: "Scope",
    enableSorting: true,
    cell: ({ row }) => (
      <Badge variant="secondary" className="text-xs">
        {row.original.scope}
      </Badge>
    ),
  },
  {
    id: "system",
    header: "Type",
    enableSorting: false,
    cell: ({ row }) =>
      row.original.isSystem ? (
        <Badge variant="outline" className="text-xs">
          System
        </Badge>
      ) : (
        <span className="text-muted-foreground text-sm">Custom</span>
      ),
  },
  {
    id: "permissions",
    header: "Permissions",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {row.original.permissions.length}
      </span>
    ),
  },
  {
    id: "users",
    header: "Users",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {row.original._count.users}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    meta: { className: "w-[110px]" },
    cell: ({ row }) => {
      const role = row.original
      const locked = role.isSystem
      const hasUsers = role._count.users > 0
      const { canUpdate, canDelete } = abilities

      return (
        <div className="flex items-center justify-end gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                type="button"
                onClick={() => onPermissions(role)}
                aria-label={
                  locked || !canUpdate
                    ? `View permissions for ${role.name}`
                    : `Edit permissions for ${role.name}`
                }
              >
                <KeyRoundIcon className="size-3.5" aria-hidden />
                <span className="sr-only">Permissions</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {locked || !canUpdate ? "View permissions" : "Edit permissions"}
            </TooltipContent>
          </Tooltip>

          <When condition={canUpdate}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  type="button"
                  disabled={locked}
                  onClick={() => onEdit(role)}
                  aria-label={`Edit ${role.name}`}
                >
                  <PencilIcon className="size-3.5" aria-hidden />
                  <span className="sr-only">Edit</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {locked ? "System roles cannot be modified" : "Edit"}
              </TooltipContent>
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
                  disabled={locked || hasUsers}
                  onClick={() => onDelete({ id: role.id, name: role.name })}
                  aria-label={`Delete ${role.name}`}
                >
                  <Trash2Icon className="size-3.5" aria-hidden />
                  <span className="sr-only">Delete</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {locked
                  ? "System roles cannot be deleted"
                  : hasUsers
                    ? "Remove users from this role first"
                    : "Delete"}
              </TooltipContent>
            </Tooltip>
          </When>
        </div>
      )
    },
  },
]
