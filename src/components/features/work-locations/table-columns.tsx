import { type ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { Link } from "react-router"

import { Badge } from "@/components/ui/badge"
import type { SubjectActionAbilities } from "@/lib/casl/action-abilities"
import type { WorkLocation } from "@/types/work-location.interface"

import { VIOLATION_ACTION_OPTIONS } from "./WorkLocationForm.options"
import { WorkLocationTableRowActions } from "./WorkLocationTableRowActions"

const violationLabel = (code: WorkLocation["violationAction"]): string => {
  const found = VIOLATION_ACTION_OPTIONS.find((o) => o.id === code)
  return found?.label ?? code
}

export const workLocationListColumns = (
  onRequestDelete: (id: number, name: string) => void,
  abilities: SubjectActionAbilities,
): ColumnDef<WorkLocation>[] => [
  {
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
    cell: ({ row }) => (
      <Link
        to={`/work-locations/${row.original.id}`}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {row.original.name}
      </Link>
    ),
    meta: { className: "min-w-[140px]" },
  },
  {
    id: "address",
    header: "Address",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground line-clamp-2 max-w-[220px] text-sm">
        {row.original.address?.trim() ? row.original.address : "—"}
      </span>
    ),
  },
  {
    id: "coordinates",
    header: "Coordinates",
    enableSorting: false,
    meta: { className: "whitespace-nowrap font-mono text-xs" },
    cell: ({ row }) => (
      <span>
        {Number(row.original.lat).toFixed(5)},{" "}
        {Number(row.original.lng).toFixed(5)}
      </span>
    ),
  },
  {
    accessorKey: "radiusMeters",
    header: "Radius (m)",
    enableSorting: true,
    meta: { className: "w-[120px] text-right tabular-nums" },
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.radiusMeters}</span>
    ),
  },
  {
    id: "violationAction",
    header: "Outside fence",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {violationLabel(row.original.violationAction)}
      </span>
    ),
  },
  {
    accessorKey: "isActive",
    header: "Status",
    enableSorting: false,
    meta: { className: "w-[100px]" },
    cell: ({ row }) => (
      <Badge variant={row.original.isActive ? "default" : "secondary"}>
        {row.original.isActive ? "Active" : "Inactive"}
      </Badge>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    enableSorting: true,
    meta: { className: "whitespace-nowrap text-sm" },
    cell: ({ row }) => {
      try {
        return format(new Date(row.original.createdAt), "MMM d, yyyy")
      } catch {
        return row.original.createdAt
      }
    },
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    meta: { className: "w-[100px] text-right" },
    cell: ({ row }) => (
      <WorkLocationTableRowActions
        workLocationId={row.original.id}
        locationName={row.original.name}
        onRequestDelete={onRequestDelete}
        canUpdate={abilities.canUpdate}
        canDelete={abilities.canDelete}
      />
    ),
  },
]
