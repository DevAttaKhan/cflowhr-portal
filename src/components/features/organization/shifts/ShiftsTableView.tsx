import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { useCallback, useMemo, useState } from "react"

import { DataTable, ListPagination } from "@/components/common"
import { Input } from "@/components/ui/input"
import { fuzzyFilter } from "@/lib/utils"
import type { ShiftTemplate } from "@/types/shift.interface"

import { shiftColumns } from "./table-columns"
import type { ShiftDeleteTarget } from "./shift.types"

type ShiftsTableViewProps = {
  data: ShiftTemplate[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onEdit: (shift: ShiftTemplate) => void
  onActiveChange: (
    shift: ShiftTemplate,
    isActive: boolean,
  ) => void | Promise<void>
  onDelete: (target: ShiftDeleteTarget) => void
  canUpdate: boolean
  canDelete: boolean
}

export const ShiftsTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onEdit,
  onActiveChange,
  onDelete,
  canUpdate,
  canDelete,
}: ShiftsTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "name", desc: false },
  ])
  const [busyShiftId, setBusyShiftId] = useState<number | null>(null)

  const handleActiveChange = useCallback(
    async (shift: ShiftTemplate, next: boolean) => {
      if (shift.isActive === next) {
        return
      }
      setBusyShiftId(shift.id)
      try {
        await onActiveChange(shift, next)
      } finally {
        setBusyShiftId(null)
      }
    },
    [onActiveChange],
  )

  const columns = useMemo(
    () =>
      shiftColumns(onEdit, onDelete, handleActiveChange, busyShiftId, {
        canUpdate,
        canDelete,
      }),
    [onEdit, onDelete, handleActiveChange, busyShiftId, canUpdate, canDelete],
  )

  const table = useReactTable<ShiftTemplate>({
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
          placeholder="Search shifts…"
          value={globalFilter}
          onChange={(e) => onGlobalFilterChange(e.target.value)}
          className="h-8 w-64"
          aria-label="Search shifts"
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
