import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useState } from "react"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  LeaveTypeFormSheet,
  LeaveTypesTableView,
  type LeaveTypeDeleteTarget,
  type LeaveTypeSheetMode,
} from "@/components/features/leave/types"
import type { AppAbility } from "@/lib/casl/ability"
import {
  useDeleteLeaveTypeMutation,
  useGetLeaveTypesQuery,
  useUpdateLeaveTypeMutation,
} from "@/store/apis/leave-type.api"
import type { LeaveType } from "@/types/leave-type.interface"

export const LeaveTypesPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "leave_type")
  const canDelete = ability.can("delete", "leave_type")

  const { data, isLoading, isError, refetch } = useGetLeaveTypesQuery()
  const [update] = useUpdateLeaveTypeMutation()
  const [deleteType, { isLoading: isDeleting }] = useDeleteLeaveTypeMutation()

  const [sheetMode, setSheetMode] = useState<LeaveTypeSheetMode | null>(null)
  const [deleteTarget, setDeleteTarget] =
    useState<LeaveTypeDeleteTarget | null>(null)
  const [globalFilter, setGlobalFilter] = useState("")

  const handleEdit = useCallback((leaveType: LeaveType) => {
    setSheetMode({ type: "edit", leaveType })
  }, [])

  const handleOpenDelete = useCallback((target: LeaveTypeDeleteTarget) => {
    setDeleteTarget(target)
  }, [])

  const handleActiveChange = useCallback(
    async (leaveType: LeaveType, isActive: boolean) => {
      try {
        await update({
          id: leaveType.id,
          body: { isActive },
        }).unwrap()
        toast.success(
          `"${leaveType.name}" ${isActive ? "activated" : "deactivated"}`
        )
      } catch {
        toast.error("Failed to update leave type status")
      }
    },
    [update]
  )

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return
    }
    try {
      await deleteType(deleteTarget.id).unwrap()
      toast.success(`"${deleteTarget.name}" deleted`)
    } catch {
      toast.error(
        "Failed to delete leave type. Deactivate it if it has allocations or requests."
      )
    } finally {
      setDeleteTarget(null)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Leave types</h1>
          <p className="text-muted-foreground text-sm">
            {data
              ? `${data.length} type${data.length !== 1 ? "s" : ""}`
              : "Configure leave catalogs and approval rules"}
          </p>
        </div>
        <Can I="create" a="leave_type">
          <Button
            type="button"
            onClick={() => setSheetMode({ type: "create" })}
          >
            <PlusIcon className="size-4" aria-hidden />
            Add leave type
          </Button>
        </Can>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <LeaveTypesTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onEdit={handleEdit}
          onActiveChange={handleActiveChange}
          onDelete={handleOpenDelete}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </PageFallback>

      <LeaveTypeFormSheet
        mode={sheetMode}
        onClose={() => setSheetMode(null)}
      />

      <WarningModal
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        tone="danger"
        title={`Delete "${deleteTarget?.name}"?`}
        descriptionText="This is permanent. Types with allocations or requests cannot be deleted."
        confirmLabel="Delete"
        confirmVariant="destructive"
        isConfirming={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
