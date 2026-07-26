import { debounce } from "lodash"
import { PlusIcon } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useAbility } from "@casl/react"
import { useSelector } from "react-redux"
import { toast } from "sonner"

import { Can, PageFallback, SelectDropdown, WarningModal, When } from "@/components/common"
import {
  AssignRolesSheet,
  LinkEmployeeSheet,
  SetPasswordSheet,
  UserCreateSheet,
  UserEditSheet,
  UsersTableView,
  type UserCreateSheetMode,
  type UserDeleteTarget,
  type UserEditSheetMode,
  type UserLinkEmployeeSheetMode,
  type UserPasswordSheetMode,
  type UserRolesSheetMode,
} from "@/components/features/admin/users"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AppAbility } from "@/lib/casl/ability"
import { extractErrorMessage } from "@/lib/error"
import { useGetRolesQuery } from "@/store/apis/role.api"
import {
  useDeleteUserMutation,
  useGetUsersPaginatedQuery,
} from "@/store/apis/user.api"
import type { RootState } from "@/store/store"
import type { UserStatus } from "@/types/auth.interface"
import type { AdminUser, UserSortFieldApi } from "@/types/user.interface"
import type { SortOrderApi } from "@/types/user.interface"

const PAGE_SIZE = 20
const SEARCH_DEBOUNCE_MS = 320

type StatusOption = { id: UserStatus | ""; label: string }

const STATUS_FILTER_OPTIONS: StatusOption[] = [
  { id: "", label: "All statuses" },
  { id: "ACTIVE", label: "Active" },
  { id: "INVITED", label: "Invited" },
  { id: "INACTIVE", label: "Inactive" },
  { id: "SUSPENDED", label: "Suspended" },
  { id: "LOCKED", label: "Locked" },
  { id: "PENDING_VERIFICATION", label: "Pending verification" },
]

type RoleFilterOption = { id: number; label: string }

const ALL_ROLES: RoleFilterOption = { id: 0, label: "All roles" }

export const UsersPage = () => {
  const ability = useAbility<AppAbility>()
  const canCreate = ability.can("create", "user")
  const canUpdate = ability.can("update", "user")
  const canDelete = ability.can("delete", "user")

  const currentUserId = useSelector(
    (state: RootState) => state.auth.user?.id
  )

  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [sortBy, setSortBy] = useState<UserSortFieldApi>("createdAt")
  const [order, setOrder] = useState<SortOrderApi>("desc")
  const [statusFilter, setStatusFilter] = useState<UserStatus | "">("")
  const [roleFilter, setRoleFilter] = useState(0)

  const [createMode, setCreateMode] = useState<UserCreateSheetMode>(null)
  const [editMode, setEditMode] = useState<UserEditSheetMode>(null)
  const [passwordMode, setPasswordMode] =
    useState<UserPasswordSheetMode>(null)
  const [rolesMode, setRolesMode] = useState<UserRolesSheetMode>(null)
  const [linkMode, setLinkMode] = useState<UserLinkEmployeeSheetMode>(null)
  const [deleteTarget, setDeleteTarget] = useState<UserDeleteTarget | null>(
    null
  )

  const { data: roles } = useGetRolesQuery()
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation()

  const applyDebouncedSearch = useMemo(
    () =>
      debounce((raw: string) => {
        const next = raw.trim()
        setDebouncedSearch((prev) => {
          if (prev !== next) {
            queueMicrotask(() => setPage(1))
          }
          return next
        })
      }, SEARCH_DEBOUNCE_MS),
    []
  )

  useEffect(() => {
    applyDebouncedSearch(searchInput)
  }, [searchInput, applyDebouncedSearch])

  useEffect(
    () => () => {
      applyDebouncedSearch.cancel()
    },
    [applyDebouncedSearch]
  )

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetUsersPaginatedQuery({
    page,
    limit: PAGE_SIZE,
    order,
    sortBy,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(roleFilter > 0 ? { roleId: roleFilter } : {}),
  })

  const roleFilterOptions = useMemo((): RoleFilterOption[] => {
    const list = (roles ?? []).map((r) => ({
      id: r.id,
      label: r.name,
    }))
    return [ALL_ROLES, ...list]
  }, [roles])

  const handleEdit = useCallback((user: AdminUser) => {
    setEditMode({ type: "edit", user })
  }, [])

  const handlePassword = useCallback((user: AdminUser) => {
    setPasswordMode({ type: "password", user })
  }, [])

  const handleRoles = useCallback((user: AdminUser) => {
    setRolesMode({ type: "roles", user })
  }, [])

  const handleLink = useCallback((user: AdminUser) => {
    setLinkMode({ type: "link", user })
  }, [])

  const handleDelete = useCallback((target: UserDeleteTarget) => {
    setDeleteTarget(target)
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return
    }
    try {
      await deleteUser(deleteTarget.id).unwrap()
      toast.success(`"${deleteTarget.fullName}" deleted`)
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to delete user")
    } finally {
      setDeleteTarget(null)
    }
  }

  // Keep role sheets in sync when user data refreshes after assign/revoke
  const usersById = useMemo(() => {
    const map = new Map<number, AdminUser>()
    for (const u of data?.data ?? []) {
      map.set(u.id, u)
    }
    return map
  }, [data])

  const rolesModeSynced: UserRolesSheetMode =
    rolesMode?.type === "roles"
      ? {
          type: "roles",
          user: usersById.get(rolesMode.user.id) ?? rolesMode.user,
        }
      : null

  const linkModeSynced: UserLinkEmployeeSheetMode =
    linkMode?.type === "link"
      ? {
          type: "link",
          user: usersById.get(linkMode.user.id) ?? linkMode.user,
        }
      : null

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Users</h1>
          <p className="text-muted-foreground text-sm">
            {data
              ? `${data.meta.total} login account${data.meta.total !== 1 ? "s" : ""}`
              : "Manage login accounts, roles, and employee links"}
          </p>
        </div>
        <Can I="create" a="user">
          <Button
            type="button"
            onClick={() => setCreateMode({ type: "create" })}
          >
            <PlusIcon className="size-4" aria-hidden />
            Add user
          </Button>
        </Can>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="users-search">Search</Label>
          <Input
            id="users-search"
            placeholder="Name, email, phone…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="h-9 w-56"
          />
        </div>
        <div className="w-44">
          <SelectDropdown
            label="Status"
            options={STATUS_FILTER_OPTIONS}
            value={statusFilter}
            onChange={(opt) => {
              setStatusFilter(opt.id)
              setPage(1)
            }}
            displayKey="label"
            valueKey="id"
            searchable={false}
            triggerClassName="h-9"
          />
        </div>
        <div className="w-48">
          <SelectDropdown
            label="Role"
            options={roleFilterOptions}
            value={roleFilter}
            onChange={(opt) => {
              setRoleFilter(opt.id)
              setPage(1)
            }}
            displayKey="label"
            valueKey="id"
            searchable
            triggerClassName="h-9"
          />
        </div>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <UsersTableView
          data={data?.data ?? []}
          meta={data?.meta}
          isLoading={isFetching}
          page={page}
          pageSize={PAGE_SIZE}
          sortBy={sortBy}
          order={order}
          currentUserId={currentUserId}
          onPageChange={setPage}
          onSortChange={(field, nextOrder) => {
            setSortBy(field)
            setOrder(nextOrder)
            setPage(1)
          }}
          onEdit={handleEdit}
          onPassword={handlePassword}
          onRoles={handleRoles}
          onLinkEmployee={handleLink}
          onDelete={handleDelete}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </PageFallback>

      <When condition={canCreate}>
        <UserCreateSheet
          mode={createMode}
          onClose={() => setCreateMode(null)}
        />
      </When>
      <When condition={canUpdate}>
        <UserEditSheet mode={editMode} onClose={() => setEditMode(null)} />
        <SetPasswordSheet
          mode={passwordMode}
          onClose={() => setPasswordMode(null)}
        />
        <AssignRolesSheet
          mode={rolesModeSynced}
          onClose={() => setRolesMode(null)}
        />
        <LinkEmployeeSheet
          mode={linkModeSynced}
          onClose={() => setLinkMode(null)}
        />
      </When>

      <WarningModal
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        tone="danger"
        title={`Delete "${deleteTarget?.fullName}"?`}
        descriptionText="This soft-deletes the account. They will no longer be able to sign in. The email cannot be reused until restored."
        confirmLabel="Delete"
        confirmVariant="destructive"
        isConfirming={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
