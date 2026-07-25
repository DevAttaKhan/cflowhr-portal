import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { extractErrorMessage } from "@/lib/error"
import { useGetPermissionsQuery } from "@/store/apis/permission.api"
import { useSetRolePermissionsMutation } from "@/store/apis/role.api"
import type { Permission } from "@/types/permission.interface"
import type { Role } from "@/types/role.interface"

type RolePermissionsSheetProps = {
  role: Role | null
  onClose: () => void
}

export const RolePermissionsSheet = ({
  role,
  onClose,
}: RolePermissionsSheetProps) => {
  const readOnly = role?.isSystem ?? false

  const { data: permissions = [], isLoading: isLoadingPerms } =
    useGetPermissionsQuery(undefined, { skip: role === null })
  const [setPermissions, { isLoading: isSaving }] =
    useSetRolePermissionsMutation()

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!role) {
      setSelectedIds(new Set())
      return
    }
    setSelectedIds(
      new Set(role.permissions.map((grant) => grant.permission.id))
    )
  }, [role])

  const grouped = useMemo(() => {
    const map = new Map<string, Permission[]>()
    for (const perm of permissions) {
      const list = map.get(perm.resource) ?? []
      list.push(perm)
      map.set(perm.resource, list)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [permissions])

  const handleToggle = (permissionId: number, checked: boolean) => {
    if (readOnly) {
      return
    }
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (checked) {
        next.add(permissionId)
      } else {
        next.delete(permissionId)
      }
      return next
    })
  }

  const handleToggleResource = (resourcePerms: Permission[], allOn: boolean) => {
    if (readOnly) {
      return
    }
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const perm of resourcePerms) {
        if (allOn) {
          next.add(perm.id)
        } else {
          next.delete(perm.id)
        }
      }
      return next
    })
  }

  const handleSave = async () => {
    if (!role || readOnly) {
      return
    }
    try {
      await setPermissions({
        id: role.id,
        body: { permissionIds: [...selectedIds] },
      }).unwrap()
      toast.success(`Permissions updated for "${role.name}"`)
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to update permissions")
    }
  }

  return (
    <Sheet open={role !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>
            {readOnly ? "View permissions" : "Permissions"} — {role?.name}
          </SheetTitle>
          <SheetDescription>
            {readOnly
              ? "System roles are managed by the seed. Permissions are shown for overview only."
              : "Toggle permission codes for this role. Changes replace the full set."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          {isLoadingPerms ? (
            <p className="text-muted-foreground text-sm">Loading permissions…</p>
          ) : (
            grouped.map(([resource, perms]) => {
              const allSelected = perms.every((p) => selectedIds.has(p.id))
              const someSelected =
                !allSelected && perms.some((p) => selectedIds.has(p.id))

              return (
                <div key={resource} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 border-b pb-2">
                    <Checkbox
                      id={`resource-${resource}`}
                      checked={
                        allSelected
                          ? true
                          : someSelected
                            ? "indeterminate"
                            : false
                      }
                      disabled={readOnly}
                      onCheckedChange={(checked) =>
                        handleToggleResource(perms, checked === true)
                      }
                      aria-label={
                        readOnly
                          ? `${resource} permissions overview`
                          : `Toggle all ${resource} permissions`
                      }
                    />
                    <Label
                      htmlFor={`resource-${resource}`}
                      className="font-medium capitalize"
                    >
                      {resource.replaceAll("_", " ")}
                    </Label>
                  </div>
                  <ul className="flex flex-col gap-2 pl-6">
                    {perms.map((perm) => (
                      <li key={perm.id} className="flex items-center gap-2">
                        <Checkbox
                          id={`perm-${perm.id}`}
                          checked={selectedIds.has(perm.id)}
                          disabled={readOnly}
                          onCheckedChange={(checked) =>
                            handleToggle(perm.id, checked === true)
                          }
                        />
                        <Label
                          htmlFor={`perm-${perm.id}`}
                          className="font-normal"
                        >
                          <span className="font-mono text-xs">{perm.code}</span>
                          {perm.description ? (
                            <span className="text-muted-foreground ml-2 text-xs">
                              {perm.description}
                            </span>
                          ) : null}
                        </Label>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })
          )}
        </div>

        <SheetFooter className="gap-2 border-t px-4 py-4 sm:flex-row">
          <Button
            type="button"
            variant={readOnly ? "default" : "outline"}
            onClick={onClose}
            disabled={isSaving}
          >
            {readOnly ? "Close" : "Cancel"}
          </Button>
          {!readOnly ? (
            <Button
              type="button"
              onClick={() => void handleSave()}
              disabled={isSaving || isLoadingPerms}
              aria-busy={isSaving}
            >
              {isSaving ? "Saving…" : "Save permissions"}
            </Button>
          ) : null}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
