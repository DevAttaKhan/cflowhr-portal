import { type ColumnDef } from "@tanstack/react-table"
import { PencilIcon, Trash2Icon } from "lucide-react"

import { When } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { SubjectActionAbilities } from "@/lib/casl/action-abilities"
import type { Designation } from "@/types/designation.interface"

import type { DesignationDeleteTarget } from "./designation.types"

export const designationColumns = (
  onEdit: (row: Designation) => void,
  onDelete: (target: DesignationDeleteTarget) => void,
  abilities: SubjectActionAbilities
): ColumnDef<Designation>[] => [
  {
    accessorKey: "title",
    header: "Title",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="font-medium">{row.original.title}</span>
    ),
  },
  {
    id: "employees",
    header: "Employees",
    enableSorting: false,
    meta: { className: "w-[120px]" },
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
                  aria-label={`Edit ${d.title}`}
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
                  onClick={() => onDelete({ id: d.id, title: d.title })}
                  aria-label={`Delete ${d.title}`}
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
