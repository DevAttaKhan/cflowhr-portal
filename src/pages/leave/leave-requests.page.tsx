import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import { SelectDropdown } from "@/components/common/SelectDropdown"
import {
  LeaveRequestFormSheet,
  LeaveRequestsTableView,
  ReviewLeaveRequestSheet,
  type CancelLeaveTarget,
  type LeaveRequestSheetMode,
  type ReviewLeaveMode,
} from "@/components/features/leave/requests"
import {
  LEAVE_STATUS_FILTER_OPTIONS,
  type LeaveStatusFilterOption,
} from "@/components/features/leave/requests/leave-request.options"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AppAbility } from "@/lib/casl/ability"
import { extractErrorMessage } from "@/lib/error"
import type { RootState } from "@/store/store"
import {
  useCancelLeaveRequestMutation,
  useGetLeaveRequestsQuery,
} from "@/store/apis/leave-request.api"
import type { LeaveRequest, LeaveStatus } from "@/types/leave-request.interface"

export const LeaveRequestsPage = () => {
  const ability = useAbility<AppAbility>()
  const user = useSelector((state: RootState) => state.auth.user)
  const canApprove = ability.can("approve", "leave_request")
  const canCancel = ability.can("cancel", "leave_request")
  const isHr =
    ability.can("approve", "leave_request") ||
    ability.can("view", "leave_allocation") ||
    ability.can("update", "leave_type")

  const [statusFilter, setStatusFilter] = useState<LeaveStatus | "">("")
  const [globalFilter, setGlobalFilter] = useState("")
  const [createMode, setCreateMode] = useState<LeaveRequestSheetMode | null>(
    null
  )
  const [reviewMode, setReviewMode] = useState<ReviewLeaveMode | null>(null)
  const [cancelTarget, setCancelTarget] = useState<CancelLeaveTarget | null>(
    null
  )

  const query = useMemo(
    () => (statusFilter ? { status: statusFilter } : undefined),
    [statusFilter]
  )
  const { data, isLoading, isError, refetch } = useGetLeaveRequestsQuery(query)
  const [cancelRequest, { isLoading: isCancelling }] =
    useCancelLeaveRequestMutation()

  const rowActions = useMemo(
    () => ({
      canApprove,
      canCancel,
      currentEmployeeId: user?.employeeId ?? null,
    }),
    [canApprove, canCancel, user?.employeeId]
  )

  const handleStatusFilterChange = (opt: LeaveStatusFilterOption) => {
    setStatusFilter(opt.id)
  }

  const handleOpenCreate = () => {
    setCreateMode({ type: "create" })
  }

  const handleApprove = useCallback((request: LeaveRequest) => {
    setReviewMode({ type: "approve", request })
  }, [])

  const handleReject = useCallback((request: LeaveRequest) => {
    setReviewMode({ type: "reject", request })
  }, [])

  const handleOpenCancel = useCallback((target: CancelLeaveTarget) => {
    setCancelTarget(target)
  }, [])

  const handleCancelConfirm = async () => {
    if (!cancelTarget) {
      return
    }
    try {
      await cancelRequest(cancelTarget.id).unwrap()
      toast.success("Leave request cancelled")
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to cancel leave request")
    } finally {
      setCancelTarget(null)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Leave requests</h1>
        <p className="text-muted-foreground text-sm">
          {data
            ? `${data.length} request${data.length !== 1 ? "s" : ""}`
            : "Submit and review leave"}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end sm:gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor="hr-leave-search">Search</Label>
            <Input
              id="hr-leave-search"
              type="search"
              placeholder="Employee, type, reason…"
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              autoComplete="off"
              aria-label="Search leave requests"
              className="h-10 w-full max-w-md"
            />
          </div>
          <div className="w-full sm:w-48">
            <SelectDropdown<LeaveStatusFilterOption>
              label="Status"
              placeholder="Status…"
              options={LEAVE_STATUS_FILTER_OPTIONS}
              value={statusFilter === "" ? "" : statusFilter}
              onChange={handleStatusFilterChange}
              displayKey="label"
              valueKey="id"
              searchable={false}
              triggerClassName="h-10 w-full justify-between font-normal"
            />
          </div>
        </div>

        <Can I="create" a="leave_request">
          <Button
            type="button"
            className="h-10 shrink-0"
            onClick={handleOpenCreate}
          >
            <PlusIcon className="size-4" aria-hidden />
            Request leave
          </Button>
        </Can>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <LeaveRequestsTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onApprove={handleApprove}
          onReject={handleReject}
          onCancel={handleOpenCancel}
          actions={rowActions}
        />
      </PageFallback>

      <LeaveRequestFormSheet
        mode={createMode}
        onClose={() => setCreateMode(null)}
        isHr={isHr}
        selfEmployeeId={user?.employeeId ?? null}
      />

      <ReviewLeaveRequestSheet
        mode={reviewMode}
        onClose={() => setReviewMode(null)}
      />

      <WarningModal
        open={cancelTarget !== null}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        tone="danger"
        title={`Cancel "${cancelTarget?.label}"?`}
        descriptionText={
          cancelTarget?.status === "APPROVED"
            ? "Approved leave will be cancelled and used days restored."
            : "This pending request will be cancelled."
        }
        confirmLabel="Cancel request"
        confirmVariant="destructive"
        isConfirming={isCancelling}
        onConfirm={handleCancelConfirm}
      />
    </div>
  )
}
