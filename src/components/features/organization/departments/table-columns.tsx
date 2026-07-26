import { type ColumnDef } from "@tanstack/react-table"
import { PencilIcon, Trash2Icon } from "lucide-react"

import { When } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { SubjectActionAbilities } from "@/lib/casl/action-abilities"
import type { Department } from "@/types/department.interface"

export type DeleteTarget = { id: number; name: string }

export const departmentColumns = (
  onEdit: (department: Department) => void,
  onDelete: (target: DeleteTarget) => void,
  onActiveChange: (department: Department, isActive: boolean) => void | Promise<void>,
  busyDepartmentId: number | null,
  abilities: SubjectActionAbilities
): ColumnDef<Department>[] => [
  {
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "code",
    header: "Code",
    enableSorting: true,
    cell: ({ row }) =>
      row.original.code ? (
        <Badge variant="secondary" className="font-mono text-xs tracking-wide">
          {row.original.code}
        </Badge>
      ) : (
        <span className="text-muted-foreground text-sm">—</span>
      ),
  },
  {
    accessorKey: "description",
    header: "Description",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground max-w-xs truncate text-sm">
        {row.original.description ?? "—"}
      </span>
    ),
  },
  {
    id: "status",
    accessorKey: "isActive",
    header: "Status",
    enableSorting: true,
    meta: { className: "w-[200px]" },
    cell: ({ row }) => {
      const d = row.original
      const busy = busyDepartmentId === d.id
      const { canUpdate } = abilities
      return (
        <div className="flex items-center gap-3">
          <Switch
            checked={d.isActive}
            disabled={busy || !canUpdate}
            onCheckedChange={(checked) => {
              void onActiveChange(d, checked)
            }}
            aria-label={
              d.isActive
                ? `Deactivate ${d.name}`
                : `Activate ${d.name}`
            }
          />
          <span className="text-muted-foreground text-sm">
            {d.isActive ? "Active" : "Inactive"}
          </span>
        </div>
      )
    },
  },
  {
    id: "employees",
    header: "Employees",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {row.original._count?.employees ?? 0}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    meta: { className: "w-[72px]" },
    cell: ({ row }) => {
      const d = row.original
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
                  onClick={() => onEdit(d)}
                  aria-label={`Edit ${d.name}`}
                >
                  <PencilIcon className="size-3.5" aria-hidden />
                  <span className="sr-only">Edit</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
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
                  onClick={() => onDelete({ id: d.id, name: d.name })}
                  aria-label={`Delete ${d.name}`}
                >
                  <Trash2Icon className="size-3.5" aria-hidden />
                  <span className="sr-only">Delete</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete</TooltipContent>
            </Tooltip>
          </When>
        </div>
      )
    },
  },
]
