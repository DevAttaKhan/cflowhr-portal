import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import { SelectDropdown } from "@/components/common/SelectDropdown"
import {
  AttendanceRequestFormSheet,
  AttendanceRequestsTableView,
  type AttendanceRequestSheetMode,
  type CancelAttendanceRequestTarget,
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
import type { AttendanceRequestStatus } from "@/types/attendance-request.interface"

export const MeAttendanceRequestsPage = () => {
  const ability = useAbility<AppAbility>()
  const user = useSelector((state: RootState) => state.auth.user)
  const [statusFilter, setStatusFilter] = useState<
    AttendanceRequestStatus | ""
  >("")
  const [globalFilter, setGlobalFilter] = useState("")
  const [createMode, setCreateMode] = useState<AttendanceRequestSheetMode>(null)
  const [cancelTarget, setCancelTarget] =
    useState<CancelAttendanceRequestTarget | null>(null)

  const query = useMemo(() => {
    const base: {
      status?: AttendanceRequestStatus
      employeeId?: number
    } = {}
    if (statusFilter) {
      base.status = statusFilter
    }
    if (user?.employeeId != null) {
      base.employeeId = user.employeeId
    }
    return Object.keys(base).length ? base : undefined
  }, [statusFilter, user?.employeeId])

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

  const handleStatusFilterChange = (
    opt: AttendanceRequestStatusFilterOption
  ) => {
    setStatusFilter(opt.id)
  }

  const handleOpenCreate = () => {
    setCreateMode({ type: "create" })
  }

  const handleCloseCreate = useCallback(() => {
    setCreateMode(null)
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
    <div className="relative flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Attendance requests
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Corrections for missing or incorrect punches
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end sm:gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor="me-req-search">Search</Label>
            <Input
              id="me-req-search"
              type="search"
              placeholder="Search by type, reason, date…"
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              autoComplete="off"
              aria-label="Search attendance requests"
              className="h-10 w-full max-w-md"
            />
          </div>
          <div className="w-full sm:w-48">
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

        <Can I="create" a="attendance_request">
          <Button
            type="button"
            className="h-10 shrink-0"
            onClick={handleOpenCreate}
          >
            <PlusIcon className="size-4" aria-hidden />
            New request
          </Button>
        </Can>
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
        onClose={handleCloseCreate}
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
