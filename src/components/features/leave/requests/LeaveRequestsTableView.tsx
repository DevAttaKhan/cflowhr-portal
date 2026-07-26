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
import type { LeaveRequest } from "@/types/leave-request.interface"

import {
  leaveRequestColumns,
  type LeaveRequestRowActions,
} from "./table-columns"
import type { CancelLeaveTarget } from "./request.types"

type LeaveRequestsTableViewProps = {
  data: LeaveRequest[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onApprove: (request: LeaveRequest) => void
  onReject: (request: LeaveRequest) => void
  onCancel: (target: CancelLeaveTarget) => void
  actions: LeaveRequestRowActions
}

export const LeaveRequestsTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onApprove,
  onReject,
  onCancel,
  actions,
}: LeaveRequestsTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "employee", desc: false },
  ])

  const columns = useMemo(
    () => leaveRequestColumns(onApprove, onReject, onCancel, actions),
    [onApprove, onReject, onCancel, actions]
  )

  const table = useReactTable<LeaveRequest>({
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
        aria-label="Search leave requests"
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
