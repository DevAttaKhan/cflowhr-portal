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
import type { AttendanceRequest } from "@/types/attendance-request.interface"

import {
  attendanceRequestColumns,
  type AttendanceRequestRowActions,
} from "./table-columns"
import type { CancelAttendanceRequestTarget } from "./request.types"

type AttendanceRequestsTableViewProps = {
  data: AttendanceRequest[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onApprove: (request: AttendanceRequest) => void
  onReject: (request: AttendanceRequest) => void
  onCancel: (target: CancelAttendanceRequestTarget) => void
  actions: AttendanceRequestRowActions
}

export const AttendanceRequestsTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onApprove,
  onReject,
  onCancel,
  actions,
}: AttendanceRequestsTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "attendanceDate", desc: true },
  ])

  const columns = useMemo(
    () =>
      attendanceRequestColumns(onApprove, onReject, onCancel, actions),
    [onApprove, onReject, onCancel, actions]
  )

  const table = useReactTable<AttendanceRequest>({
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
        placeholder="Search requests…"
        aria-label="Search attendance requests"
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
