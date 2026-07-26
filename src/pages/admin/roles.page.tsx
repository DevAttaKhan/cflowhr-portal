import { PlusIcon } from "lucide-react"
import { useCallback, useState } from "react"
import { useAbility } from "@casl/react"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal, When } from "@/components/common"
import {
  RoleFormSheet,
  RolePermissionsSheet,
  RolesTableView,
  type RoleDeleteTarget,
  type RoleSheetMode,
} from "@/components/features/admin/roles"
import { Button } from "@/components/ui/button"
import type { AppAbility } from "@/lib/casl/ability"
import { extractErrorMessage } from "@/lib/error"
import {
  useDeleteRoleMutation,
  useGetRolesQuery,
} from "@/store/apis/role.api"
import type { Role } from "@/types/role.interface"

export const RolesPage = () => {
  const ability = useAbility<AppAbility>()
  const canCreate = ability.can("create", "role")
  const canUpdate = ability.can("update", "role")
  const canDelete = ability.can("delete", "role")

  const { data, isLoading, isError, refetch } = useGetRolesQuery()
  const [deleteRole, { isLoading: isDeleting }] = useDeleteRoleMutation()

  const [sheetMode, setSheetMode] = useState<RoleSheetMode | null>(null)
  const [permissionsRole, setPermissionsRole] = useState<Role | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<RoleDeleteTarget | null>(
    null
  )
  const [globalFilter, setGlobalFilter] = useState("")

  const handleEditRole = useCallback((role: Role) => {
    setSheetMode({ type: "edit", role })
  }, [])

  const handlePermissions = useCallback((role: Role) => {
    setPermissionsRole(role)
  }, [])

  const handleOpenDelete = useCallback((target: RoleDeleteTarget) => {
    setDeleteTarget(target)
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return
    }
    try {
      await deleteRole(deleteTarget.id).unwrap()
      toast.success(`"${deleteTarget.name}" deleted`)
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to delete role")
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
          <h1 className="text-xl font-semibold tracking-tight">
            Roles & Permissions
          </h1>
          <p className="text-muted-foreground text-sm">
            {data
              ? `${data.length} role${data.length !== 1 ? "s" : ""}`
              : "Configure roles and their permission sets"}
          </p>
        </div>
        <Can I="create" a="role">
          <Button type="button" onClick={() => setSheetMode({ type: "create" })}>
            <PlusIcon className="size-4" aria-hidden />
            Add role
          </Button>
        </Can>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <RolesTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onEdit={handleEditRole}
          onPermissions={handlePermissions}
          onDelete={handleOpenDelete}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </PageFallback>

      <When condition={canCreate || canUpdate}>
        <RoleFormSheet mode={sheetMode} onClose={handleCloseSheet} />
      </When>
      <RolePermissionsSheet
        role={permissionsRole}
        onClose={() => setPermissionsRole(null)}
      />

      <WarningModal
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        tone="danger"
        title={`Delete "${deleteTarget?.name}"?`}
        descriptionText="This is permanent. Only roles with no active users can be deleted."
        confirmLabel="Delete"
        confirmVariant="destructive"
        isConfirming={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
