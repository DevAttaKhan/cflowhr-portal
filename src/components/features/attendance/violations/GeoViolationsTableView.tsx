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
import { fuzzyFilter } from "@/lib/utils"
import type { GeoViolation } from "@/types/geo-violation.interface"

import { geoViolationColumns } from "./table-columns"

type GeoViolationsTableViewProps = {
  data: GeoViolation[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onReview: (violation: GeoViolation) => void
  canUpdate: boolean
}

export const GeoViolationsTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onReview,
  canUpdate,
}: GeoViolationsTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "occurredAt", desc: true },
  ])

  const columns = useMemo(
    () => geoViolationColumns(onReview, canUpdate),
    [onReview, canUpdate]
  )

  const table = useReactTable<GeoViolation>({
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
    autoResetPageIndex: true,
  })

  return (
    <div className="flex flex-col gap-4">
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
