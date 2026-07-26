import { useAbility } from "@casl/react"
import { useCallback, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { PageFallback, WarningModal } from "@/components/common"
import { SelectDropdown } from "@/components/common/SelectDropdown"
import {
  AttendanceRequestsTableView,
  ReviewAttendanceRequestSheet,
  type CancelAttendanceRequestTarget,
  type ReviewAttendanceMode,
} from "@/components/features/me/requests"
import {
  ATTENDANCE_REQUEST_STATUS_FILTER_OPTIONS,
  type AttendanceRequestStatusFilterOption,
} from "@/components/features/me/requests/attendance-request.options"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AppAbility } from "@/lib/casl/ability"
import { extractErrorMessage } from "@/lib/error"
import {
  useCancelAttendanceRequestMutation,
  useGetAttendanceRequestsQuery,
} from "@/store/apis/attendance-request.api"
import type { RootState } from "@/store/store"
import type {
  AttendanceRequest,
  AttendanceRequestStatus,
} from "@/types/attendance-request.interface"

export const AttendanceRequestsPage = () => {
  const ability = useAbility<AppAbility>()
  const user = useSelector((state: RootState) => state.auth.user)
  const canApprove = ability.can("approve", "attendance_request")
  const canCancel = ability.can("cancel", "attendance_request")

  const [statusFilter, setStatusFilter] = useState<
    AttendanceRequestStatus | ""
  >("PENDING")
  const [globalFilter, setGlobalFilter] = useState("")
  const [reviewMode, setReviewMode] = useState<ReviewAttendanceMode>(null)
  const [cancelTarget, setCancelTarget] =
    useState<CancelAttendanceRequestTarget | null>(null)

  const query = useMemo(
    () => (statusFilter ? { status: statusFilter } : undefined),
    [statusFilter]
  )
  const { data, isLoading, isError, refetch } =
    useGetAttendanceRequestsQuery(query)
  const [cancelRequest, { isLoading: isCancelling }] =
    useCancelAttendanceRequestMutation()

  const rowActions = useMemo(
    () => ({
      canApprove,
      canCancel,
      currentEmployeeId: user?.employeeId ?? null,
      showEmployee: true,
    }),
    [canApprove, canCancel, user?.employeeId]
  )

  const hasActiveFilters =
    globalFilter.trim() !== "" || statusFilter !== "PENDING"

  const handleClearAllFilters = () => {
    setStatusFilter("PENDING")
    setGlobalFilter("")
  }

  const handleStatusFilterChange = (
    opt: AttendanceRequestStatusFilterOption
  ) => {
    setStatusFilter(opt.id)
  }

  const handleApprove = useCallback((request: AttendanceRequest) => {
    setReviewMode({ type: "approve", request })
  }, [])

  const handleReject = useCallback((request: AttendanceRequest) => {
    setReviewMode({ type: "reject", request })
  }, [])

  const handleOpenCancel = useCallback(
    (target: CancelAttendanceRequestTarget) => {
      setCancelTarget(target)
    },
    []
  )

  const handleCancelConfirm = async () => {
    if (!cancelTarget) {
      return
    }
    try {
      await cancelRequest(cancelTarget.id).unwrap()
      toast.success("Attendance request cancelled")
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to cancel request")
    } finally {
      setCancelTarget(null)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Attendance requests
        </h1>
        <p className="text-muted-foreground text-sm">
          Approve or reject employee punch corrections
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor="hr-req-search">Search</Label>
            <Input
              id="hr-req-search"
              type="search"
              placeholder="Employee, type, reason…"
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              autoComplete="off"
              aria-label="Search attendance requests"
              className="max-w-2xl"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="shrink-0 sm:h-10"
            disabled={!hasActiveFilters}
            onClick={handleClearAllFilters}
            aria-label="Clear all filters"
          >
            Clear all filters
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectDropdown<AttendanceRequestStatusFilterOption>
            label="Status"
            placeholder="Status…"
            options={ATTENDANCE_REQUEST_STATUS_FILTER_OPTIONS}
            value={statusFilter === "" ? "" : statusFilter}
            onChange={handleStatusFilterChange}
            displayKey="label"
            valueKey="id"
            searchable={false}
            triggerClassName="h-10 w-full justify-between font-normal"
          />
        </div>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <AttendanceRequestsTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onApprove={handleApprove}
          onReject={handleReject}
          onCancel={handleOpenCancel}
          actions={rowActions}
        />
      </PageFallback>

      <ReviewAttendanceRequestSheet
        mode={reviewMode}
        onClose={() => setReviewMode(null)}
      />

      <WarningModal
        open={cancelTarget !== null}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        tone="danger"
        title={`Cancel "${cancelTarget?.label}"?`}
        descriptionText="This attendance request will be cancelled."
        confirmLabel="Cancel request"
        confirmVariant="destructive"
        isConfirming={isCancelling}
        onConfirm={handleCancelConfirm}
      />
    </div>
  )
}
