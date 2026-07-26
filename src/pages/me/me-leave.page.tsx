import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import {
  LeaveRequestFormSheet,
  LeaveRequestsTableView,
  type CancelLeaveTarget,
  type LeaveRequestSheetMode,
} from "@/components/features/leave/requests"
import { Button } from "@/components/ui/button"
import type { AppAbility } from "@/lib/casl/ability"
import {
  useCancelLeaveRequestMutation,
  useGetLeaveRequestsQuery,
} from "@/store/apis/leave-request.api"
import type { RootState } from "@/store/store"
import type { LeaveStatus } from "@/types/leave-request.interface"

export const MeLeavePage = () => {
  const ability = useAbility<AppAbility>()
  const user = useSelector((state: RootState) => state.auth.user)
  const [status, setStatus] = useState<"" | LeaveStatus>("")
  const [globalFilter, setGlobalFilter] = useState("")
  const [createMode, setCreateMode] = useState<LeaveRequestSheetMode | null>(
    null
  )
  const [cancelTarget, setCancelTarget] = useState<CancelLeaveTarget | null>(
    null
  )

  const query = useMemo(() => {
    const base: { status?: LeaveStatus; employeeId?: number } = {}
    if (status) {
      base.status = status
    }
    if (user?.employeeId != null) {
      base.employeeId = user.employeeId
    }
    return Object.keys(base).length ? base : undefined
  }, [status, user?.employeeId])

  const { data, isLoading, isError, refetch } = useGetLeaveRequestsQuery(query)
  const [cancelRequest, { isLoading: isCancelling }] =
    useCancelLeaveRequestMutation()

  const rowActions = useMemo(
    () => ({
      canApprove: false,
      canCancel: ability.can("cancel", "leave_request"),
      currentEmployeeId: user?.employeeId ?? null,
    }),
    [ability, user?.employeeId]
  )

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
          <h1 className="text-xl font-semibold tracking-tight">My leave</h1>
          <p className="text-muted-foreground text-sm">
            Submit and track your leave requests.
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
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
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
          onApprove={() => undefined}
          onReject={() => undefined}
          onCancel={handleOpenCancel}
          actions={rowActions}
        />
      </PageFallback>

      <LeaveRequestFormSheet
        mode={createMode}
        onClose={() => setCreateMode(null)}
        isHr={false}
        selfEmployeeId={user?.employeeId ?? null}
      />

      <WarningModal
        open={cancelTarget !== null}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        tone="danger"
        title={`Cancel "${cancelTarget?.label}"?`}
        descriptionText="This leave request will be cancelled."
        confirmLabel="Cancel request"
        confirmVariant="destructive"
        isConfirming={isCancelling}
        onConfirm={handleCancelConfirm}
      />
    </div>
  )
}
