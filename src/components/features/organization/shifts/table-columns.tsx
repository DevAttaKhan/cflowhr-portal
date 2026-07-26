import { type ColumnDef } from "@tanstack/react-table"
import { PencilIcon, Trash2Icon } from "lucide-react"

import { When } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { SubjectActionAbilities } from "@/lib/casl/action-abilities"
import {
  formatShiftTimeLabel,
  formatWorkingDaysShort,
} from "@/lib/shift-display"
import type { ShiftTemplate } from "@/types/shift.interface"

import type { ShiftDeleteTarget } from "./shift.types"

export const shiftColumns = (
  onEdit: (row: ShiftTemplate) => void,
  onDelete: (target: ShiftDeleteTarget) => void,
  onActiveChange: (shift: ShiftTemplate, isActive: boolean) => void | Promise<void>,
  busyShiftId: number | null,
  abilities: SubjectActionAbilities,
): ColumnDef<ShiftTemplate>[] => [
  {
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    id: "hours",
    header: "Hours",
    enableSorting: false,
    cell: ({ row }) => {
      const s = row.original
      return (
        <span className="text-muted-foreground text-sm tabular-nums">
          {formatShiftTimeLabel(s.startTime)} – {formatShiftTimeLabel(s.endTime)}
        </span>
      )
    },
  },
  {
    accessorKey: "breakMinutes",
    header: "Break",
    enableSorting: true,
    meta: { className: "w-[72px]" },
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm tabular-nums">
        {row.original.breakMinutes}m
      </span>
    ),
  },
  {
    id: "days",
    header: "Days",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground max-w-[140px] truncate text-sm">
        {formatWorkingDaysShort(row.original.workingDays)}
      </span>
    ),
  },
  {
    accessorKey: "graceMinutes",
    header: "Grace",
    enableSorting: true,
    meta: { className: "w-[72px]" },
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm tabular-nums">
        {row.original.graceMinutes}m
      </span>
    ),
  },
  {
    accessorKey: "overtimeAfterMinutes",
    header: "OT after",
    enableSorting: true,
    meta: { className: "w-[80px]" },
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm tabular-nums">
        {row.original.overtimeAfterMinutes}m
      </span>
    ),
  },
  {
    id: "employees",
    header: "Staff",
    enableSorting: false,
    meta: { className: "w-[64px]" },
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {row.original._count?.employees ?? 0}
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
      const s = row.original
      const busy = busyShiftId === s.id
      const { canUpdate } = abilities
      return (
        <div className="flex items-center gap-3">
          <Switch
            checked={s.isActive}
            disabled={busy || !canUpdate}
            onCheckedChange={(checked) => {
              void onActiveChange(s, checked)
            }}
            aria-label={
              s.isActive ? `Deactivate ${s.name}` : `Activate ${s.name}`
            }
          />
          <span className="text-muted-foreground text-sm">
            {s.isActive ? "Active" : "Inactive"}
          </span>
        </div>
      )
    },
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    meta: { className: "w-[72px]" },
    cell: ({ row }) => {
      const s = row.original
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
                  onClick={() => onEdit(s)}
                  aria-label={`Edit ${s.name}`}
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
                  onClick={() => onDelete({ id: s.id, name: s.name })}
                  aria-label={`Delete ${s.name}`}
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
