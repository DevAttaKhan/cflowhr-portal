import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useState } from "react"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  ShiftFormSheet,
  ShiftsTableView,
  type ShiftDeleteTarget,
  type ShiftSheetMode,
} from "@/components/features/organization/shifts"
import type { AppAbility } from "@/lib/casl/ability"
import { extractErrorMessage } from "@/lib/error"
import {
  useDeleteShiftMutation,
  useGetShiftsQuery,
  useUpdateShiftMutation,
} from "@/store/apis/shift.api"
import type { ShiftTemplate } from "@/types/shift.interface"

export const ShiftsPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "shift")
  const canDelete = ability.can("delete", "shift")

  const { data, isLoading, isError, refetch } = useGetShiftsQuery()
  const [update] = useUpdateShiftMutation()
  const [deleteShift, { isLoading: isDeleting }] = useDeleteShiftMutation()

  const [sheetMode, setSheetMode] = useState<ShiftSheetMode | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ShiftDeleteTarget | null>(
    null
  )
  const [globalFilter, setGlobalFilter] = useState("")

  const handleEdit = useCallback((shift: ShiftTemplate) => {
    setSheetMode({ type: "edit", shift })
  }, [])

  const handleOpenDelete = useCallback((target: ShiftDeleteTarget) => {
    setDeleteTarget(target)
  }, [])

  const handleActiveChange = useCallback(
    async (shift: ShiftTemplate, isActive: boolean) => {
      try {
        await update({ id: shift.id, body: { isActive } }).unwrap()
        toast.success(
          `"${shift.name}" ${isActive ? "activated" : "deactivated"}`
        )
      } catch {
        toast.error("Failed to update shift status")
      }
    },
    [update]
  )

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return
    }
    try {
      await deleteShift(deleteTarget.id).unwrap()
      toast.success(`"${deleteTarget.name}" deleted`)
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to delete shift")
    } finally {
      setDeleteTarget(null)
    }
  }

  const handleCloseSheet = useCallback(() => {
    setSheetMode(null)
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Shifts</h1>
          <p className="text-sm text-muted-foreground">
            Work schedules: times, breaks, and working days
          </p>
        </div>
        <Can I="create" a="shift">
          <Button type="button" onClick={() => setSheetMode({ type: "create" })}>
            <PlusIcon className="size-4" aria-hidden />
            Add shift
          </Button>
        </Can>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <ShiftsTableView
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

      <ShiftFormSheet mode={sheetMode} onClose={handleCloseSheet} />

      <WarningModal
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        tone="danger"
        title={`Delete "${deleteTarget?.name}"?`}
        descriptionText="You cannot delete a shift while employees are still assigned to it."
        confirmLabel="Delete"
        confirmVariant="destructive"
        isConfirming={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
