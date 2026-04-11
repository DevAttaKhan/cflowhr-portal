import { type ColumnDef } from "@tanstack/react-table"
import { PencilIcon, PowerIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { Department } from "@/types/department.interface"

export type ToggleTarget = { id: number; name: string; isActive: boolean }
export type DeleteTarget = { id: number; name: string }

export const departmentColumns = (
  onEdit: (department: Department) => void,
  onToggle: (target: ToggleTarget) => void,
  onDelete: (target: DeleteTarget) => void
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
    accessorKey: "isActive",
    header: "Status",
    enableSorting: true,
    cell: ({ row }) =>
      row.original.isActive ? (
        <Badge
          variant="default"
          className="border-0 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-400"
        >
          Active
        </Badge>
      ) : (
        <Badge variant="secondary" className="text-muted-foreground">
          Inactive
        </Badge>
      ),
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
    meta: { className: "w-[100px]" },
    cell: ({ row }) => {
      const d = row.original
      return (
        <div className="flex items-center justify-end gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onEdit(d)}
              >
                <PencilIcon className="size-3.5" />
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
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                onClick={() =>
                  onToggle({ id: d.id, name: d.name, isActive: d.isActive })
                }
              >
                <PowerIcon className="size-3.5" />
                <span className="sr-only">
                  {d.isActive ? "Deactivate" : "Activate"}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {d.isActive ? "Deactivate" : "Activate"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => onDelete({ id: d.id, name: d.name })}
              >
                <Trash2Icon className="size-3.5" />
                <span className="sr-only">Delete</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete</TooltipContent>
          </Tooltip>
        </div>
      )
    },
  },
]
