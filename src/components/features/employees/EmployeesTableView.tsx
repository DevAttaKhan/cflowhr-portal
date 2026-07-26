import {
  getCoreRowModel,
  type PaginationState,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { useMemo } from "react"

import { DataTable, ListPagination } from "@/components/common"
import { cn } from "@/lib/utils"
import type {
  Employee,
  EmployeeSortFieldApi,
  EmployeesListMeta,
  SortOrderApi,
} from "@/types/employee.interface"

import { employeeListColumns } from "./table-columns"

const sortFieldFromColumnId = (id: string): EmployeeSortFieldApi | null => {
  const allowed: EmployeeSortFieldApi[] = [
    "fullName",
    "employeeCode",
    "joinDate",
    "status",
    "createdAt",
  ]
  return allowed.includes(id as EmployeeSortFieldApi)
    ? (id as EmployeeSortFieldApi)
    : null
}

type EmployeesTableViewProps = {
  data: Employee[]
  meta: EmployeesListMeta | undefined
  isLoading: boolean
  page: number
  pageSize: number
  sortBy: EmployeeSortFieldApi
  order: SortOrderApi
  canUpdateEmployee: boolean
  canCreateUser: boolean
  onPageChange: (page1Based: number) => void
  onSortChange: (field: EmployeeSortFieldApi, order: SortOrderApi) => void
  onCreateAccount: (employee: Employee) => void
}

export const EmployeesTableView = ({
  data,
  meta,
  isLoading,
  page,
  pageSize,
  sortBy,
  order,
  canUpdateEmployee,
  canCreateUser,
  onPageChange,
  onSortChange,
  onCreateAccount,
}: EmployeesTableViewProps) => {
  const columns = useMemo(
    () =>
      employeeListColumns({
        canUpdateEmployee,
        canCreateUser,
        onCreateAccount,
      }),
    [canUpdateEmployee, canCreateUser, onCreateAccount]
  )
  const pagination: PaginationState = {
    pageIndex: Math.max(0, page - 1),
    pageSize,
  }

  const sorting: SortingState = [
    { id: sortBy, desc: order === "desc" },
  ]

  /** TanStack requires pageCount ≥ 1 when using manual pagination; ListPagination uses real meta.totalPages. */
  const tablePageCount = Math.max(1, meta?.totalPages ?? 1)

  const table = useReactTable<Employee>({
    data,
    columns,
    pageCount: tablePageCount,
    state: { pagination, sorting },
    manualPagination: true,
    manualSorting: true,
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(pagination) : updater
      onPageChange(next.pageIndex + 1)
    },
    onSortingChange: (updater) => {
      const prev = sorting
      const next = typeof updater === "function" ? updater(prev) : updater
      const first = next[0]
      if (!first) {
        return
      }
      const field = sortFieldFromColumnId(first.id)
      if (!field) {
        return
      }
      onSortChange(field, first.desc ? "desc" : "asc")
    },
    getCoreRowModel: getCoreRowModel(),
  })

  const total = meta?.total ?? 0
  const listPageCount = meta?.totalPages ?? 0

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
      {total > 0 ? (
        <p className="text-muted-foreground text-sm">
          {total} employee{total !== 1 ? "s" : ""} total
        </p>
      ) : !isLoading ? (
        <p className="text-muted-foreground text-sm">No employees match.</p>
      ) : null}
      <ListPagination
        pageCount={listPageCount}
        forcePage={page - 1}
        onPageChange={(idx) => {
          onPageChange(idx + 1)
        }}
        showSummary
        totalItems={total}
        pageSize={pageSize}
      />
    </div>
  )
}
