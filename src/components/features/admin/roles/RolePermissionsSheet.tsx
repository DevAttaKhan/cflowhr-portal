import { useEffect, useMemo, useState, type ChangeEvent } from "react"
import { useAbility } from "@casl/react"
import { SearchIcon } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { AppAbility } from "@/lib/casl/ability"
import { extractErrorMessage } from "@/lib/error"
import { useGetPermissionsQuery } from "@/store/apis/permission.api"
import { useSetRolePermissionsMutation } from "@/store/apis/role.api"
import type { Permission } from "@/types/permission.interface"
import type { Role } from "@/types/role.interface"

import { PermissionResourceSection } from "./PermissionResourceSection"

type RolePermissionsSheetProps = {
  role: Role | null
  onClose: () => void
}

export const RolePermissionsSheet = ({
  role,
  onClose,
}: RolePermissionsSheetProps) => {
  const ability = useAbility<AppAbility>()
  const readOnly =
    (role?.isSystem ?? false) || !ability.can("update", "role")

  const { data: permissions = [], isLoading: isLoadingPerms } =
    useGetPermissionsQuery(undefined, { skip: role === null })
  const [setPermissions, { isLoading: isSaving }] =
    useSetRolePermissionsMutation()

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [initialIds, setInitialIds] = useState<Set<number>>(new Set())
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (!role) {
      setSelectedIds(new Set())
      setInitialIds(new Set())
      setSearchQuery("")
      return
    }
    const ids = new Set(role.permissions.map((grant) => grant.permission.id))
    setSelectedIds(ids)
    setInitialIds(new Set(ids))
    setSearchQuery("")
  }, [role])

  const filteredPermissions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) {
      return permissions
    }
    return permissions.filter((perm) => {
      const haystack = [
        perm.code,
        perm.resource,
        perm.action,
        perm.description ?? "",
      ]
        .join(" ")
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [permissions, searchQuery])

  const grouped = useMemo(() => {
    const map = new Map<string, Permission[]>()
    for (const perm of filteredPermissions) {
      const list = map.get(perm.resource) ?? []
      list.push(perm)
      map.set(perm.resource, list)
    }
    return [...map.entries()]
      .map(([resource, perms]) => [
        resource,
        [...perms].sort((a, b) => a.action.localeCompare(b.action)),
      ] as const)
      .sort(([a], [b]) => a.localeCompare(b))
  }, [filteredPermissions])

  const isDirty = useMemo(() => {
    if (selectedIds.size !== initialIds.size) {
      return true
    }
    for (const id of selectedIds) {
      if (!initialIds.has(id)) {
        return true
      }
    }
    return false
  }, [selectedIds, initialIds])

  const handleToggle = (permissionId: number, enabled: boolean) => {
    if (readOnly) {
      return
    }
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (enabled) {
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

  const handleSelectAll = () => {
    if (readOnly) {
      return
    }
    setSelectedIds(new Set(permissions.map((perm) => perm.id)))
  }

  const handleClearAll = () => {
    if (readOnly) {
      return
    }
    setSelectedIds(new Set())
  }

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value)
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

  const grantedTotal = selectedIds.size
  const catalogTotal = permissions.length

  return (
    <Sheet open={role !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 data-[side=right]:sm:max-w-2xl">
        <SheetHeader className="border-b pb-4">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <SheetTitle className="text-left">
              {readOnly ? "View permissions" : "Assign permissions"}
            </SheetTitle>
            {readOnly ? (
              <Badge variant="secondary">System</Badge>
            ) : isDirty ? (
              <Badge variant="outline">Unsaved</Badge>
            ) : null}
          </div>
          <SheetDescription className="text-left">
            <span className="text-foreground font-medium">{role?.name}</span>
            {readOnly
              ? " — seed-managed role. Grants are shown for overview only."
              : " — enable actions per resource. Saving replaces the full grant set."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-3 border-b px-4 py-3">
          <div className="relative">
            <SearchIcon
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
              aria-hidden
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search by resource, action, or code…"
              className="pl-8"
              aria-label="Search permissions"
              disabled={isLoadingPerms}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-muted-foreground text-xs tabular-nums">
              {isLoadingPerms
                ? "Loading catalogue…"
                : `${grantedTotal} of ${catalogTotal} granted`}
            </p>
            {!readOnly ? (
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={handleSelectAll}
                  disabled={isLoadingPerms || grantedTotal === catalogTotal}
                >
                  Select all
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={handleClearAll}
                  disabled={isLoadingPerms || grantedTotal === 0}
                >
                  Clear
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
          {isLoadingPerms ? (
            <p className="text-muted-foreground text-sm">Loading permissions…</p>
          ) : grouped.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              No permissions match “{searchQuery.trim()}”.
            </p>
          ) : (
            grouped.map(([resource, perms]) => (
              <PermissionResourceSection
                key={resource}
                resource={resource}
                permissions={perms}
                selectedIds={selectedIds}
                onToggle={handleToggle}
                onToggleResource={handleToggleResource}
                readOnly={readOnly}
              />
            ))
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
              disabled={isSaving || isLoadingPerms || !isDirty}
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
