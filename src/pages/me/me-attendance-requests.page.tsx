import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import {
  AttendanceRequestFormSheet,
  AttendanceRequestsTableView,
  type AttendanceRequestSheetMode,
  type CancelAttendanceRequestTarget,
} from "@/components/features/me/requests"
import { Button } from "@/components/ui/button"
import type { AppAbility } from "@/lib/casl/ability"
import {
  useCancelAttendanceRequestMutation,
  useGetAttendanceRequestsQuery,
} from "@/store/apis/attendance-request.api"
import type { RootState } from "@/store/store"
import type { AttendanceRequestStatus } from "@/types/attendance-request.interface"

export const MeAttendanceRequestsPage = () => {
  const ability = useAbility<AppAbility>()
  const user = useSelector((state: RootState) => state.auth.user)
  const [status, setStatus] = useState<"" | AttendanceRequestStatus>("")
  const [globalFilter, setGlobalFilter] = useState("")
  const [createMode, setCreateMode] = useState<AttendanceRequestSheetMode>(null)
  const [cancelTarget, setCancelTarget] =
    useState<CancelAttendanceRequestTarget | null>(null)

  const query = useMemo(() => {
    const base: {
      status?: AttendanceRequestStatus
      employeeId?: number
    } = {}
    if (status) {
      base.status = status
    }
    if (user?.employeeId != null) {
      base.employeeId = user.employeeId
    }
    return Object.keys(base).length ? base : undefined
  }, [status, user?.employeeId])

  const { data, isLoading, isError, refetch } =
    useGetAttendanceRequestsQuery(query)
  const [cancelRequest, { isLoading: isCancelling }] =
    useCancelAttendanceRequestMutation()

  const rowActions = useMemo(
    () => ({
      canApprove: false,
      canCancel: ability.can("cancel", "attendance_request"),
      currentEmployeeId: user?.employeeId ?? null,
      showEmployee: false,
    }),
    [ability, user?.employeeId]
  )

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
            Corrections for missing or incorrect punches.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          <Can I="create" a="attendance_request">
            <Button
              type="button"
              onClick={() => setCreateMode({ type: "create" })}
            >
              <PlusIcon className="size-4" aria-hidden />
              New request
            </Button>
          </Can>
        </div>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <AttendanceRequestsTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onApprove={() => undefined}
          onReject={() => undefined}
          onCancel={handleOpenCancel}
          actions={rowActions}
        />
      </PageFallback>

      <AttendanceRequestFormSheet
        mode={createMode}
        onClose={() => setCreateMode(null)}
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
