import { useAbility } from "@casl/react"
import { LayersIcon, PlusIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { toast } from "sonner"

import { Can, PageFallback } from "@/components/common"
import {
  LeaveAllocationFormSheet,
  LeaveAllocationsMatrixView,
  groupAllocationsByEmployee,
  leaveTypesForMatrix,
  type LeaveAllocationSheetMode,
} from "@/components/features/leave/allocations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { AppAbility } from "@/lib/casl/ability"
import {
  useBulkAllocateLeaveMutation,
  useGetLeaveAllocationsQuery,
} from "@/store/apis/leave-allocation.api"
import { useGetLeaveTypesQuery } from "@/store/apis/leave-type.api"
import type { LeaveAllocation } from "@/types/leave-allocation.interface"

export const LeaveAllocationsPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "leave_allocation")
  const canCreate = ability.can("create", "leave_allocation")
  const currentYear = new Date().getFullYear()

  const [year, setYear] = useState(currentYear)
  const [globalFilter, setGlobalFilter] = useState("")
  const [sheetMode, setSheetMode] = useState<LeaveAllocationSheetMode | null>(
    null
  )

  const {
    data: allocations,
    isLoading: allocationsLoading,
    isError: allocationsError,
    refetch: refetchAllocations,
  } = useGetLeaveAllocationsQuery({ year })
  const {
    data: leaveTypes,
    isLoading: typesLoading,
    isError: typesError,
    refetch: refetchTypes,
  } = useGetLeaveTypesQuery()
  const [bulkAllocate, { isLoading: isBulkAllocating }] =
    useBulkAllocateLeaveMutation()

  const matrixTypes = useMemo(
    () => leaveTypesForMatrix(leaveTypes ?? []).filter((type) => type.isActive),
    [leaveTypes]
  )

  const rows = useMemo(
    () => groupAllocationsByEmployee(allocations ?? []),
    [allocations]
  )

  const handleEdit = useCallback((allocation: LeaveAllocation) => {
    setSheetMode({ type: "edit", allocation })
  }, [])

  const handleAllocateCell = useCallback(
    (employeeId: number, leaveTypeId: number) => {
      const leaveType = leaveTypes?.find((type) => type.id === leaveTypeId)
      setSheetMode({
        type: "create",
        employeeId,
        leaveTypeId,
        defaultDays: leaveType?.defaultDays ?? 0,
      })
    },
    [leaveTypes]
  )

  const handleBulkAllocate = async () => {
    try {
      const result = await bulkAllocate({ year }).unwrap()
      toast.success(
        `Bulk allocate: ${result.created} created, ${result.skipped} skipped`
      )
    } catch {
      toast.error("Bulk allocate failed")
    }
  }

  const handleRetry = () => {
    void refetchAllocations()
    void refetchTypes()
  }

  const isLoading = allocationsLoading || typesLoading
  const isError = allocationsError || typesError

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Leave allocations
          </h1>
          <p className="text-muted-foreground text-sm">
            One row per employee · balances by leave type for {year}
            {rows.length > 0
              ? ` · ${rows.length} employee${rows.length !== 1 ? "s" : ""}`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="number"
            className="w-28"
            value={year}
            onChange={(event) => setYear(Number(event.target.value) || year)}
            aria-label="Allocation year"
            min={2000}
            max={2100}
          />
          <Can I="create" a="leave_allocation">
            <Button
              type="button"
              variant="outline"
              onClick={handleBulkAllocate}
              disabled={isBulkAllocating}
            >
              <LayersIcon className="size-4" aria-hidden />
              {isBulkAllocating ? "Allocating…" : "Bulk allocate"}
            </Button>
            <Button
              type="button"
              onClick={() => setSheetMode({ type: "create" })}
            >
              <PlusIcon className="size-4" aria-hidden />
              Allocate
            </Button>
          </Can>
        </div>
      </div>

      <Input
        value={globalFilter}
        onChange={(event) => setGlobalFilter(event.target.value)}
        placeholder="Search employees…"
        aria-label="Search employees"
        className="max-w-sm"
      />

      <PageFallback isLoading={isLoading} isError={isError} onRetry={handleRetry}>
        <LeaveAllocationsMatrixView
          rows={rows}
          leaveTypes={matrixTypes}
          globalFilter={globalFilter}
          canUpdate={canUpdate}
          canCreate={canCreate}
          onEdit={handleEdit}
          onAllocate={handleAllocateCell}
        />
      </PageFallback>

      <LeaveAllocationFormSheet
        mode={sheetMode}
        onClose={() => setSheetMode(null)}
        defaultYear={year}
      />
    </div>
  )
}
