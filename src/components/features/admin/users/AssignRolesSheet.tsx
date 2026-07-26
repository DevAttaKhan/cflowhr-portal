import { useMemo, useState } from "react"
import { useAbility } from "@casl/react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { useGetRolesQuery } from "@/store/apis/role.api"
import {
  useAssignUserRoleMutation,
  useRevokeUserRoleMutation,
} from "@/store/apis/user.api"
import type { RootState } from "@/store/store"
import type { Role } from "@/types/role.interface"

import type { UserRolesSheetMode } from "./user.types"

type AssignRolesSheetProps = {
  mode: UserRolesSheetMode
  onClose: () => void
}

type RoleOption = { id: number; label: string }

export const AssignRolesSheet = ({ mode, onClose }: AssignRolesSheetProps) => {
  const user = mode?.type === "roles" ? mode.user : null
  const ability = useAbility<AppAbility>()
  const canManagePlatform =
    ability.can("manage", "all") || ability.can("manage", "platform")
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id)

  const { data: roles = [] } = useGetRolesQuery(undefined, {
    skip: mode === null,
  })
  const [assignRole, { isLoading: isAssigning }] = useAssignUserRoleMutation()
  const [revokeRole, { isLoading: isRevoking }] = useRevokeUserRoleMutation()
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null)

  const activeMemberships = useMemo(
    () => (user?.userRoles ?? []).filter((m) => m.status === "ACTIVE"),
    [user]
  )

  const activeRoleIds = useMemo(
    () => new Set(activeMemberships.map((m) => m.roleId)),
    [activeMemberships]
  )

  const availableRoles = useMemo((): RoleOption[] => {
    return roles
      .filter((r: Role) => {
        if (r.status !== "ACTIVE") {
          return false
        }
        if (activeRoleIds.has(r.id)) {
          return false
        }
        if (!canManagePlatform && r.scope === "PLATFORM") {
          return false
        }
        return true
      })
      .map((r) => ({ id: r.id, label: `${r.name} (${r.scope})` }))
  }, [roles, activeRoleIds, canManagePlatform])

  const handleAssign = async () => {
    if (!user || selectedRoleId == null) {
      return
    }
    try {
      await assignRole({
        id: user.id,
        body: { roleId: selectedRoleId },
      }).unwrap()
      toast.success("Role assigned")
      setSelectedRoleId(null)
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to assign role")
    }
  }

  const handleRevoke = async (roleId: number, roleName: string) => {
    if (!user) {
      return
    }
    if (user.id === currentUserId) {
      toast.error("You cannot revoke your own role")
      return
    }
    try {
      await revokeRole({ id: user.id, roleId }).unwrap()
      toast.success(`Revoked "${roleName}"`)
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to revoke role")
    }
  }

  const isBusy = isAssigning || isRevoking

  return (
    <Sheet
      open={mode !== null}
      onOpenChange={(open) => {
        if (!open) {
          setSelectedRoleId(null)
          onClose()
        }
      }}
    >
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Manage roles</SheetTitle>
          <SheetDescription>
            {user
              ? `Active roles for ${user.fullName}`
              : "Assign or revoke roles"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Active roles</p>
            {activeMemberships.length === 0 ? (
              <p className="text-muted-foreground text-sm">No active roles.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {activeMemberships.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-md border px-3 py-2"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium">{m.role.name}</span>
                      <Badge variant="outline" className="w-fit text-xs">
                        {m.role.scope}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      disabled={isBusy || user?.id === currentUserId}
                      onClick={() => void handleRevoke(m.roleId, m.role.name)}
                    >
                      Revoke
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium">Assign a role</p>
            <SelectDropdown
              options={availableRoles}
              value={selectedRoleId}
              onChange={(opt) => setSelectedRoleId(opt.id)}
              displayKey="label"
              valueKey="id"
              placeholder="Select a role…"
              emptyMessage="No more roles to assign."
            />
            <Button
              type="button"
              onClick={() => void handleAssign()}
              disabled={isBusy || selectedRoleId == null}
              aria-busy={isAssigning}
            >
              {isAssigning ? "Assigning…" : "Assign role"}
            </Button>
          </div>
        </div>

        <SheetFooter className="border-t px-4 py-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
