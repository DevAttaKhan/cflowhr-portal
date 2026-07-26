import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import {
  LeaveRequestFormSheet,
  LeaveRequestsTableView,
  ReviewLeaveRequestSheet,
  type CancelLeaveTarget,
  type LeaveRequestSheetMode,
  type ReviewLeaveMode,
} from "@/components/features/leave/requests"
import { Button } from "@/components/ui/button"
import type { AppAbility } from "@/lib/casl/ability"
import type { RootState } from "@/store/store"
import {
  useCancelLeaveRequestMutation,
  useGetLeaveRequestsQuery,
} from "@/store/apis/leave-request.api"
import type { LeaveRequest, LeaveStatus } from "@/types/leave-request.interface"

const STATUS_FILTERS: Array<{ value: "" | LeaveStatus; label: string }> = [
  { value: "", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
]

export const LeaveRequestsPage = () => {
  const ability = useAbility<AppAbility>()
  const user = useSelector((state: RootState) => state.auth.user)
  const canApprove = ability.can("approve", "leave_request")
  const canCancel = ability.can("cancel", "leave_request")
  const isHr =
    ability.can("approve", "leave_request") ||
    ability.can("view", "leave_allocation") ||
    ability.can("update", "leave_type")

  const [status, setStatus] = useState<"" | LeaveStatus>("")
  const [globalFilter, setGlobalFilter] = useState("")
  const [createMode, setCreateMode] = useState<LeaveRequestSheetMode | null>(
    null
  )
  const [reviewMode, setReviewMode] = useState<ReviewLeaveMode | null>(null)
  const [cancelTarget, setCancelTarget] = useState<CancelLeaveTarget | null>(
    null
  )

  const query = useMemo(
    () => (status ? { status } : undefined),
    [status]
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
    } catch {
      toast.error("Failed to cancel leave request")
    } finally {
      setCancelTarget(null)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Leave requests
          </h1>
          <p className="text-muted-foreground text-sm">
            {data
              ? `${data.length} request${data.length !== 1 ? "s" : ""}`
              : "Submit and review leave"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="border-input bg-background h-9 rounded-md border px-3 text-sm"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "" | LeaveStatus)
            }
            aria-label="Filter by status"
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Can I="create" a="leave_request">
            <Button
              type="button"
              onClick={() => setCreateMode({ type: "create" })}
            >
              <PlusIcon className="size-4" aria-hidden />
              Request leave
            </Button>
          </Can>
        </div>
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
