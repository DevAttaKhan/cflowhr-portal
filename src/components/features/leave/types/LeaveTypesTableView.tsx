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
import type { LeaveType } from "@/types/leave-type.interface"

import { leaveTypeColumns } from "./table-columns"
import type { LeaveTypeDeleteTarget } from "./leave-type.types"

type LeaveTypesTableViewProps = {
  data: LeaveType[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onEdit: (leaveType: LeaveType) => void
  onActiveChange: (
    leaveType: LeaveType,
    isActive: boolean
  ) => void | Promise<void>
  onDelete: (target: LeaveTypeDeleteTarget) => void
  canUpdate: boolean
  canDelete: boolean
}

export const LeaveTypesTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onEdit,
  onActiveChange,
  onDelete,
  canUpdate,
  canDelete,
}: LeaveTypesTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "code", desc: false },
  ])
  const [busyId, setBusyId] = useState<number | null>(null)

  const handleActiveChange = useCallback(
    async (leaveType: LeaveType, next: boolean) => {
      if (leaveType.isActive === next) {
        return
      }
      setBusyId(leaveType.id)
      try {
        await onActiveChange(leaveType, next)
      } finally {
        setBusyId(null)
      }
    },
    [onActiveChange]
  )

  const columns = useMemo(
    () =>
      leaveTypeColumns(onEdit, onDelete, handleActiveChange, busyId, {
        canUpdate,
        canDelete,
      }),
    [onEdit, onDelete, handleActiveChange, busyId, canUpdate, canDelete]
  )

  const table = useReactTable<LeaveType>({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(globalFilter) : updater
      onGlobalFilterChange(next)
    },
    globalFilterFn: fuzzyFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  })

  return (
    <div className="flex flex-col gap-4">
      <Input
        value={globalFilter}
        onChange={(event) => onGlobalFilterChange(event.target.value)}
        placeholder="Search leave types…"
        aria-label="Search leave types"
        className="max-w-sm"
      />
      <DataTable table={table} />
      <ListPagination
        pageCount={table.getPageCount()}
        forcePage={table.getState().pagination.pageIndex}
        onPageChange={(page) => table.setPageIndex(page)}
        showSummary
        totalItems={table.getFilteredRowModel().rows.length}
        pageSize={table.getState().pagination.pageSize}
        className="mt-4"
      />
    </div>
  )
}
