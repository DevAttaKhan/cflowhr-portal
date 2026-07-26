import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { useMemo, useState } from "react"

import { DataTable, ListPagination } from "@/components/common"
import { Input } from "@/components/ui/input"
import { fuzzyFilter } from "@/lib/utils"
import type { Role } from "@/types/role.interface"

import { roleColumns } from "./table-columns"
import type { RoleDeleteTarget } from "./role.types"

type RolesTableViewProps = {
  data: Role[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onEdit: (role: Role) => void
  onPermissions: (role: Role) => void
  onDelete: (target: RoleDeleteTarget) => void
  canUpdate: boolean
  canDelete: boolean
}

export const RolesTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onEdit,
  onPermissions,
  onDelete,
  canUpdate,
  canDelete,
}: RolesTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "name", desc: false },
  ])

  const columns = useMemo(
    () =>
      roleColumns(onEdit, onPermissions, onDelete, { canUpdate, canDelete }),
    [onEdit, onPermissions, onDelete, canUpdate, canDelete]
  )

  const table = useReactTable<Role>({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(globalFilter) : updater
      onGlobalFilterChange(next)
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: fuzzyFilter,
    initialState: { pagination: { pageSize: 10 } },
    autoResetPageIndex: true,
  })

  const { pageIndex } = table.getState().pagination

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Search roles…"
          value={globalFilter}
          onChange={(e) => onGlobalFilterChange(e.target.value)}
          className="h-8 w-64"
          aria-label="Search roles"
        />
      </div>

      <DataTable table={table} />
      <ListPagination
        pageCount={table.getPageCount()}
        forcePage={pageIndex}
        onPageChange={(p) => table.setPageIndex(p)}
        showSummary
        totalItems={table.getFilteredRowModel().rows.length}
        pageSize={table.getState().pagination.pageSize}
        className="mt-4"
      />
    </div>
  )
}
