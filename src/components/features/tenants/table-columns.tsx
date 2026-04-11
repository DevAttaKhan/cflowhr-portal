import { type ColumnDef } from "@tanstack/react-table"
import { format, parseISO } from "date-fns"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getInitials } from "@/lib/get-initials"
import { cn } from "@/lib/utils"
import type { TenantListItem } from "@/types/tenant.interface"

import { TenantRowActions } from "./TenantRowActions"

const formatIsoDate = (
  iso: string | null | undefined,
  dateFmt: string
): string => {
  if (!iso) {
    return "—"
  }
  try {
    return format(parseISO(iso), dateFmt)
  } catch {
    return "—"
  }
}

export const tenantStatusBadgeClassName = (status: string): string => {
  switch (status) {
    case "ACTIVE":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
    case "TRIAL":
      return "border-sky-500/30 bg-sky-500/10 text-sky-900 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-200"
    case "SUSPENDED":
      return "border-amber-500/35 bg-amber-500/12 text-amber-950 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
    case "CANCELLED":
      return "border-destructive/35 bg-destructive/10 text-destructive dark:border-destructive/45 dark:bg-destructive/15 dark:text-red-300"
    default:
      return "border-border bg-muted text-muted-foreground"
  }
}

export const tenantListColumns = (): ColumnDef<TenantListItem>[] => [
  {
    accessorKey: "id",
    header: "ID",
    enableSorting: true,
    meta: { className: "w-[72px] font-medium" },
  },
  {
    id: "owner",
    accessorFn: (row) => row.owner?.fullName ?? row.owner?.email ?? "",
    header: "Owner",
    enableSorting: true,
    cell: ({ row }) => {
      const owner = row.original.owner
      if (!owner) {
        return <span className="text-muted-foreground">—</span>
      }
      const label = owner.fullName?.trim() || owner.email
      return (
        <div className="flex max-w-[300px] items-start justify-start gap-3">
          <Avatar size="lg" className="shrink-0">
            <AvatarFallback className="text-sm font-semibold">
              {getInitials(label)}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
            <span className="truncate font-medium">{owner.fullName}</span>
            <span className="truncate text-sm text-muted-foreground">
              {owner.email}
            </span>
          </div>
        </div>
      )
    },
    meta: { className: "min-w-[260px]" },
  },
  {
    accessorKey: "name",
    header: "Tenant Name",
    enableSorting: true,
    meta: { className: "min-w-[140px]" },
  },
  {
    accessorKey: "slug",
    header: "Slug",
    enableSorting: true,
    meta: { className: "min-w-[120px]" },
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: true,
    cell: ({ row }) => {
      const status = row.original.status
      return (
        <span
          className={cn(
            "inline-flex rounded-md border px-2 py-0.5 text-xs font-semibold tracking-wide uppercase",
            tenantStatusBadgeClassName(status)
          )}
        >
          {status}
        </span>
      )
    },
    meta: { className: "w-[120px]" },
  },
  {
    accessorKey: "plan",
    header: "Plan",
    enableSorting: true,
    meta: { className: "w-[100px]" },
  },
  {
    accessorKey: "maxEmployees",
    header: "Max employees",
    enableSorting: true,
    meta: { className: "w-[130px] text-right tabular-nums" },
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.maxEmployees}</span>
    ),
  },

  {
    accessorKey: "createdAt",
    header: "Created",
    enableSorting: true,
    cell: ({ row }) => formatIsoDate(row.original.createdAt, "MMM d, yyyy"),
    meta: { className: "w-[120px]" },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    cell: ({ row }) => <TenantRowActions tenant={row.original} />,
    meta: { className: "w-[64px] text-right" },
  },
]
