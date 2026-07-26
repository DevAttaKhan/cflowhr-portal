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
  type CancelLeaveTarget,
  type LeaveRequestSheetMode,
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
import {
  useCancelLeaveRequestMutation,
  useGetLeaveRequestsQuery,
} from "@/store/apis/leave-request.api"
import type { RootState } from "@/store/store"
import type { LeaveStatus } from "@/types/leave-request.interface"

export const MeLeavePage = () => {
  const ability = useAbility<AppAbility>()
  const user = useSelector((state: RootState) => state.auth.user)
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | "">("")
  const [globalFilter, setGlobalFilter] = useState("")
  const [createMode, setCreateMode] = useState<LeaveRequestSheetMode | null>(
    null
  )
  const [cancelTarget, setCancelTarget] = useState<CancelLeaveTarget | null>(
    null
  )

  const query = useMemo(() => {
    const base: { status?: LeaveStatus; employeeId?: number } = {}
    if (statusFilter) {
      base.status = statusFilter
    }
    if (user?.employeeId != null) {
      base.employeeId = user.employeeId
    }
    return Object.keys(base).length ? base : undefined
  }, [statusFilter, user?.employeeId])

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

  const handleStatusFilterChange = (opt: LeaveStatusFilterOption) => {
    setStatusFilter(opt.id)
  }

  const handleOpenCreate = () => {
    setCreateMode({ type: "create" })
  }

  const handleCloseCreate = useCallback(() => {
    setCreateMode(null)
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
    <div className="relative flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          My leave
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Submit and track your leave requests
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end sm:gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor="me-leave-search">Search</Label>
            <Input
              id="me-leave-search"
              type="search"
              placeholder="Search by type, dates, reason…"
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
          onApprove={() => undefined}
          onReject={() => undefined}
          onCancel={handleOpenCancel}
          actions={rowActions}
        />
      </PageFallback>

      <LeaveRequestFormSheet
        mode={createMode}
        onClose={handleCloseCreate}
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
