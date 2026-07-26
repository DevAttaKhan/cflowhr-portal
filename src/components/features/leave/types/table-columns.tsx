import { type ColumnDef } from "@tanstack/react-table"
import { PencilIcon, Trash2Icon } from "lucide-react"

import { When } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import type { SubjectActionAbilities } from "@/lib/casl/action-abilities"
import type { LeaveType } from "@/types/leave-type.interface"

import type { LeaveTypeDeleteTarget } from "./leave-type.types"

export const leaveTypeColumns = (
  onEdit: (leaveType: LeaveType) => void,
  onDelete: (target: LeaveTypeDeleteTarget) => void,
  onActiveChange: (leaveType: LeaveType, isActive: boolean) => void | Promise<void>,
  busyId: number | null,
  abilities: SubjectActionAbilities
): ColumnDef<LeaveType>[] => [
  {
    accessorKey: "code",
    header: "Code",
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-mono text-xs tracking-wide">
        {row.original.code}
      </Badge>
    ),
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "defaultDays",
    header: "Default days",
  },
  {
    id: "flags",
    header: "Rules",
    enableSorting: false,
    cell: ({ row }) => {
      const t = row.original
      return (
        <div className="text-muted-foreground flex flex-wrap gap-1 text-xs">
          <When condition={t.isPaid}>
            <Badge variant="outline">Paid</Badge>
          </When>
          <When condition={!t.isPaid}>
            <Badge variant="outline">Unpaid</Badge>
          </When>
          <When condition={t.requiresApproval}>
            <Badge variant="outline">Approval</Badge>
          </When>
          <When condition={t.carryForward}>
            <Badge variant="outline">Carry {t.maxCarryDays}d</Badge>
          </When>
          <When condition={t.minNoticeDays > 0}>
            <Badge variant="outline">Notice {t.minNoticeDays}d</Badge>
          </When>
        </div>
      )
    },
  },
  {
    id: "status",
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      const t = row.original
      const busy = busyId === t.id
      return (
        <div className="flex items-center gap-3">
          <Switch
            checked={t.isActive}
            disabled={busy || !abilities.canUpdate}
            onCheckedChange={(checked) => {
              void onActiveChange(t, checked)
            }}
            aria-label={
              t.isActive ? `Deactivate ${t.name}` : `Activate ${t.name}`
            }
          />
          <span className="text-muted-foreground text-sm">
            {t.isActive ? "Active" : "Inactive"}
          </span>
        </div>
      )
    },
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    cell: ({ row }) => {
      const t = row.original
      return (
        <div className="flex justify-end gap-1">
          <When condition={abilities.canUpdate}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Edit ${t.name}`}
              onClick={() => onEdit(t)}
            >
              <PencilIcon className="size-4" aria-hidden />
            </Button>
          </When>
          <When condition={abilities.canDelete}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${t.name}`}
              onClick={() => onDelete({ id: t.id, name: t.name })}
            >
              <Trash2Icon className="size-4" aria-hidden />
            </Button>
          </When>
        </div>
      )
    },
  },
]
