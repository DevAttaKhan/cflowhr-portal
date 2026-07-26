import { useAbility } from "@casl/react"
import { useCallback, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { PageFallback, WarningModal } from "@/components/common"
import {
  AttendanceRequestsTableView,
  ReviewAttendanceRequestSheet,
  type CancelAttendanceRequestTarget,
  type ReviewAttendanceMode,
} from "@/components/features/me/requests"
import type { AppAbility } from "@/lib/casl/ability"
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

  const [status, setStatus] = useState<"" | AttendanceRequestStatus>("PENDING")
  const [globalFilter, setGlobalFilter] = useState("")
  const [reviewMode, setReviewMode] = useState<ReviewAttendanceMode>(null)
  const [cancelTarget, setCancelTarget] =
    useState<CancelAttendanceRequestTarget | null>(null)

  const query = useMemo(
    () => (status ? { status } : undefined),
    [status]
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
    } catch {
      toast.error("Failed to cancel request")
    } finally {
      setCancelTarget(null)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Attendance requests
          </h1>
          <p className="text-muted-foreground text-sm">
            Approve or reject employee punch corrections.
          </p>
        </div>
        <select
          className="border-input bg-background h-9 rounded-md border px-3 text-sm"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as "" | AttendanceRequestStatus)
          }
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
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
