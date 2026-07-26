/* eslint-disable react-hooks/incompatible-library */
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
import type { Designation } from "@/types/designation.interface"

import { designationColumns } from "./table-columns"
import type { DesignationDeleteTarget } from "./designation.types"

type DesignationsTableViewProps = {
  data: Designation[]
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  onEdit: (designation: Designation) => void
  onDelete: (target: DesignationDeleteTarget) => void
  canUpdate: boolean
  canDelete: boolean
}

export const DesignationsTableView = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  onEdit,
  onDelete,
  canUpdate,
  canDelete,
}: DesignationsTableViewProps) => {
  "use no memo"
  const [sorting, setSorting] = useState<SortingState>([
    { id: "title", desc: false },
  ])

  const columns = useMemo(
    () => designationColumns(onEdit, onDelete, { canUpdate, canDelete }),
    [onEdit, onDelete, canUpdate, canDelete]
  )

  const table = useReactTable<Designation>({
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
          placeholder="Search designations…"
          value={globalFilter}
          onChange={(e) => onGlobalFilterChange(e.target.value)}
          className="h-8 w-64"
          aria-label="Search designations"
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
