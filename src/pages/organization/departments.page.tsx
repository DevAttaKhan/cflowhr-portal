import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useState } from "react"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DepartmentFormSheet,
  DepartmentsTableView,
  type DeleteTarget,
  type DepartmentSheetMode,
} from "@/components/features/organization/departments"
import type { AppAbility } from "@/lib/casl/ability"
import {
  useDeleteDepartmentMutation,
  useGetDepartmentsQuery,
  useUpdateDepartmentMutation,
} from "@/store/apis/department.api"
import type { Department } from "@/types/department.interface"

export const DepartmentsPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "department")
  const canDelete = ability.can("delete", "department")

  const { data, isLoading, isError, refetch } = useGetDepartmentsQuery()
  const [update] = useUpdateDepartmentMutation()
  const [deleteDept, { isLoading: isDeleting }] = useDeleteDepartmentMutation()

  const [sheetMode, setSheetMode] = useState<DepartmentSheetMode | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [globalFilter, setGlobalFilter] = useState("")

  const handleEditDepartment = useCallback((department: Department) => {
    setSheetMode({ type: "edit", department })
  }, [])

  const handleOpenDelete = useCallback((target: DeleteTarget) => {
    setDeleteTarget(target)
  }, [])

  const handleDepartmentActiveChange = useCallback(
    async (department: Department, isActive: boolean) => {
      try {
        await update({
          id: department.id,
          body: { isActive },
        }).unwrap()
        toast.success(
          `"${department.name}" ${isActive ? "activated" : "deactivated"}`
        )
      } catch {
        toast.error("Failed to update department status")
      }
    },
    [update]
  )

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return
    }
    try {
      await deleteDept(deleteTarget.id).unwrap()
      toast.success(`"${deleteTarget.name}" deleted`)
    } catch {
      toast.error("Failed to delete department")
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
          <h1 className="text-xl font-semibold tracking-tight">Departments</h1>
          <p className="text-muted-foreground text-sm">
            {data
              ? `${data.length} department${data.length !== 1 ? "s" : ""}`
              : "Manage your organisation's departments"}
          </p>
        </div>
        <Can I="create" a="department">
          <Button type="button" onClick={() => setSheetMode({ type: "create" })}>
            <PlusIcon className="size-4" aria-hidden />
            Add department
          </Button>
        </Can>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <DepartmentsTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onEdit={handleEditDepartment}
          onActiveChange={handleDepartmentActiveChange}
          onDelete={handleOpenDelete}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </PageFallback>

      <DepartmentFormSheet mode={sheetMode} onClose={handleCloseSheet} />

      <WarningModal
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        tone="danger"
        title={`Delete "${deleteTarget?.name}"?`}
        descriptionText="This is permanent. Employees assigned to this department will need to be reassigned."
        confirmLabel="Delete"
        confirmVariant="destructive"
        isConfirming={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
