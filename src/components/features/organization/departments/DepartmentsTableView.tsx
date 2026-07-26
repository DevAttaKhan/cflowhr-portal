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
import type { Department } from "@/types/department.interface"

import { departmentColumns, type DeleteTarget } from "./table-columns"

type DepartmentsTableViewProps = {
  data: Department[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onEdit: (department: Department) => void
  onActiveChange: (
    department: Department,
    isActive: boolean
  ) => void | Promise<void>
  onDelete: (target: DeleteTarget) => void
  canUpdate: boolean
  canDelete: boolean
}

export const DepartmentsTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onEdit,
  onActiveChange,
  onDelete,
  canUpdate,
  canDelete,
}: DepartmentsTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "name", desc: false },
  ])
  const [busyDepartmentId, setBusyDepartmentId] = useState<number | null>(null)

  const handleActiveChange = useCallback(
    async (department: Department, next: boolean) => {
      if (department.isActive === next) {
        return
      }
      setBusyDepartmentId(department.id)
      try {
        await onActiveChange(department, next)
      } finally {
        setBusyDepartmentId(null)
      }
    },
    [onActiveChange]
  )

  const columns = useMemo(
    () =>
      departmentColumns(
        onEdit,
        onDelete,
        handleActiveChange,
        busyDepartmentId,
        { canUpdate, canDelete }
      ),
    [onEdit, onDelete, handleActiveChange, busyDepartmentId, canUpdate, canDelete]
  )

  const table = useReactTable<Department>({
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
          placeholder="Search departments…"
          value={globalFilter}
          onChange={(e) => onGlobalFilterChange(e.target.value)}
          className="h-8 w-64"
          aria-label="Search departments"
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
