import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useState } from "react"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DesignationFormSheet,
  DesignationsTableView,
  type DesignationDeleteTarget,
  type DesignationSheetMode,
} from "@/components/features/organization/designations"
import type { AppAbility } from "@/lib/casl/ability"
import { extractErrorMessage } from "@/lib/error"
import {
  useDeleteDesignationMutation,
  useGetDesignationsQuery,
} from "@/store/apis/designation.api"
import type { Designation } from "@/types/designation.interface"

export const DesignationsPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "designation")
  const canDelete = ability.can("delete", "designation")

  const { data, isLoading, isError, refetch } = useGetDesignationsQuery()
  const [deleteDesignation, { isLoading: isDeleting }] =
    useDeleteDesignationMutation()

  const [sheetMode, setSheetMode] = useState<DesignationSheetMode | null>(null)
  const [deleteTarget, setDeleteTarget] =
    useState<DesignationDeleteTarget | null>(null)
  const [globalFilter, setGlobalFilter] = useState("")

  const handleEdit = useCallback((designation: Designation) => {
    setSheetMode({ type: "edit", designation })
  }, [])

  const handleOpenDelete = useCallback((target: DesignationDeleteTarget) => {
    setDeleteTarget(target)
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return
    }
    try {
      await deleteDesignation(deleteTarget.id).unwrap()
      toast.success(`"${deleteTarget.title}" deleted`)
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to delete designation")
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
          <h1 className="text-xl font-semibold tracking-tight">Designations</h1>
          <p className="text-sm text-muted-foreground">
            {data
              ? `${data.length} designation${data.length !== 1 ? "s" : ""}`
              : "Job titles unique to your organisation"}
          </p>
        </div>
        <Can I="create" a="designation">
          <Button type="button" onClick={() => setSheetMode({ type: "create" })}>
            <PlusIcon className="size-4" aria-hidden />
            Add designation
          </Button>
        </Can>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <DesignationsTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onEdit={handleEdit}
          onDelete={handleOpenDelete}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </PageFallback>

      <DesignationFormSheet mode={sheetMode} onClose={handleCloseSheet} />

      <WarningModal
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        tone="danger"
        title={`Delete "${deleteTarget?.title}"?`}
        descriptionText="You cannot delete a designation while employees are still assigned to it."
        confirmLabel="Delete"
        confirmVariant="destructive"
        isConfirming={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
