import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table"
import { Plus } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router"

import { DataTable, ListPagination, SelectDropdown } from "@/components/common"
import { tenantListColumns } from "@/components/features/tenants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { tenantGlobalFilterFn } from "@/lib/table-filters"
import { useGetTenantsQuery } from "@/store/apis/tenant.api"

type FilterOption = { id: string; label: string }

const STATUS_OPTIONS: FilterOption[] = [
  { id: "all", label: "All statuses" },
  { id: "ACTIVE", label: "Active" },
  { id: "SUSPENDED", label: "Suspended" },
  { id: "TRIAL", label: "Trial" },
  { id: "CANCELLED", label: "Cancelled" },
]

const PLAN_OPTIONS: FilterOption[] = [
  { id: "all", label: "All plans" },
  { id: "FREE", label: "Free" },
  { id: "STARTER", label: "Starter" },
  { id: "GROWTH", label: "Growth" },
  { id: "ENTERPRISE", label: "Enterprise" },
  { id: "TRIAL", label: "Trial" },
]

export const TenantsListPage = () => {
  const { data: tenants, isLoading, isError } = useGetTenantsQuery()
  const [statusFilter, setStatusFilter] = useState("all")
  const [planFilter, setPlanFilter] = useState("all")
  const [globalFilter, setGlobalFilter] = useState("")
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  })

  const hasActiveFilters =
    statusFilter !== "all" ||
    planFilter !== "all" ||
    globalFilter.trim() !== ""

  const handleClearFilters = () => {
    setStatusFilter("all")
    setPlanFilter("all")
    setGlobalFilter("")
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  const filteredBySelects = useMemo(() => {
    const list = tenants ?? []
    return list.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) {
        return false
      }
      if (planFilter !== "all" && row.plan !== planFilter) {
        return false
      }
      return true
    })
  }, [tenants, statusFilter, planFilter])

  const columns = useMemo(() => tenantListColumns(), [])

  // TanStack Table returns unstable function refs; React Compiler skips memoization for this hook.
  // eslint-disable-next-line react-hooks/incompatible-library -- intentional useReactTable usage
  const table = useReactTable({
    data: filteredBySelects,
    columns,
    state: {
      sorting,
      globalFilter,
      pagination,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: tenantGlobalFilterFn,
    autoResetPageIndex: true,
  })

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tenants</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Organizations registered on the platform.
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex w-full max-w-sm flex-col gap-2 lg:max-w-xs lg:shrink-0">
          <Label htmlFor="tenant-search">Search</Label>
          <Input
            id="tenant-search"
            type="search"
            className="w-full"
            placeholder="Name, slug, owner, plan…"
            value={globalFilter}
            onChange={(e) => {
              setGlobalFilter(e.target.value)
            }}
            autoComplete="off"
            aria-label="Search tenants"
          />
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-end sm:justify-end">
          <SelectDropdown<FilterOption>
            className="w-full min-w-[200px] sm:w-[200px]"
            label="Status"
            options={STATUS_OPTIONS}
            value={statusFilter}
            displayKey="label"
            valueKey="id"
            placeholder="Filter by status"
            onChange={(opt) => {
              setStatusFilter(opt.id)
            }}
          />
          <SelectDropdown<FilterOption>
            className="w-full min-w-[200px] sm:w-[200px]"
            label="Plan"
            options={PLAN_OPTIONS}
            value={planFilter}
            displayKey="label"
            valueKey="id"
            placeholder="Filter by plan"
            onChange={(opt) => {
              setPlanFilter(opt.id)
            }}
          />
          <div className="flex w-full flex-wrap justify-end gap-2 sm:ml-auto sm:w-auto">
            <Button
              type="button"
              variant="outline"
              disabled={!hasActiveFilters}
              onClick={handleClearFilters}
              aria-label="Clear all filters"
            >
              Clear filters
            </Button>
            <Button type="button" asChild>
              <Link
                to="/tenants/new"
                className="inline-flex items-center gap-2"
              >
                <Plus className="size-4 shrink-0" aria-hidden />
                Create tenant
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {isError ? (
        <p className="text-destructive text-sm" role="alert">
          Could not load tenants. Check your connection and try again.
        </p>
      ) : null}

      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          <DataTable table={table} />
          <ListPagination
            pageCount={table.getPageCount()}
            forcePage={table.getState().pagination.pageIndex}
            onPageChange={(pageIndex) => {
              table.setPageIndex(pageIndex)
            }}
            showSummary
            totalItems={table.getFilteredRowModel().rows.length}
            pageSize={table.getState().pagination.pageSize}
          />
        </>
      )}
    </div>
  )
}
