import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type PaginationState,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { useMemo, useState } from "react"

import { DataTable, ListPagination } from "@/components/common"
import { cn } from "@/lib/utils"
import type { WorkLocation } from "@/types/work-location.interface"

import { workLocationListColumns } from "./table-columns"

const PAGE_SIZE = 20

type WorkLocationsTableViewProps = {
  data: WorkLocation[]
  isLoading: boolean
  onRequestDelete: (id: number, name: string) => void
  canUpdate: boolean
  canDelete: boolean
}

export const WorkLocationsTableView = ({
  data,
  isLoading,
  onRequestDelete,
  canUpdate,
  canDelete,
}: WorkLocationsTableViewProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  })

  const columns = useMemo(
    () =>
      workLocationListColumns(onRequestDelete, { canUpdate, canDelete }),
    [onRequestDelete, canUpdate, canDelete],
  )

  const table = useReactTable<WorkLocation>({
    data,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    autoResetPageIndex: true,
  })

  const totalFiltered = table.getPrePaginationRowModel().rows.length
  const pageCount = table.getPageCount()

  return (
    <div className="flex flex-col gap-4">
      <div
        className={cn(
          "relative min-h-[200px]",
          isLoading && "pointer-events-none opacity-60",
        )}
      >
        <DataTable table={table} />
      </div>
      {totalFiltered > 0 ? (
        <p className="text-muted-foreground text-sm">
          {totalFiltered === 1
            ? "1 location matches your filters"
            : `${totalFiltered} locations match your filters`}
        </p>
      ) : !isLoading ? (
        <p className="text-muted-foreground text-sm">No locations match.</p>
      ) : null}
      <ListPagination
        pageCount={pageCount}
        forcePage={table.getState().pagination.pageIndex}
        onPageChange={(idx) => {
          table.setPageIndex(idx)
        }}
        showSummary
        totalItems={totalFiltered}
        pageSize={table.getState().pagination.pageSize}
      />
    </div>
  )
}
