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
import type { Attendance } from "@/types/attendance.interface"

import { attendanceLogColumns } from "./table-columns"

type AttendanceLogTableViewProps = {
  data: Attendance[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onEdit: (attendance: Attendance) => void
  canUpdate: boolean
}

export const AttendanceLogTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onEdit,
  canUpdate,
}: AttendanceLogTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "date", desc: true },
  ])

  const columns = useMemo(
    () => attendanceLogColumns(onEdit, canUpdate),
    [onEdit, canUpdate]
  )

  const table = useReactTable<Attendance>({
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
        placeholder="Search attendance…"
        aria-label="Search attendance log"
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
