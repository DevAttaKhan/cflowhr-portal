import {
  getCoreRowModel,
  type PaginationState,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { useMemo } from "react"

import { DataTable, ListPagination } from "@/components/common"
import { cn } from "@/lib/utils"
import type {
  AdminUser,
  SortOrderApi,
  UserSortFieldApi,
  UsersListMeta,
} from "@/types/user.interface"

import { userListColumns } from "./table-columns"
import type { UserDeleteTarget } from "./user.types"

const sortFieldFromColumnId = (id: string): UserSortFieldApi | null => {
  const allowed: UserSortFieldApi[] = [
    "email",
    "fullName",
    "status",
    "lastLoginAt",
    "createdAt",
  ]
  return allowed.includes(id as UserSortFieldApi)
    ? (id as UserSortFieldApi)
    : null
}

type UsersTableViewProps = {
  data: AdminUser[]
  meta: UsersListMeta | undefined
  isLoading: boolean
  page: number
  pageSize: number
  sortBy: UserSortFieldApi
  order: SortOrderApi
  currentUserId: number | undefined
  onPageChange: (page1Based: number) => void
  onSortChange: (field: UserSortFieldApi, order: SortOrderApi) => void
  onEdit: (user: AdminUser) => void
  onPassword: (user: AdminUser) => void
  onRoles: (user: AdminUser) => void
  onLinkEmployee: (user: AdminUser) => void
  onDelete: (target: UserDeleteTarget) => void
  canUpdate: boolean
  canDelete: boolean
}

export const UsersTableView = ({
  data,
  meta,
  isLoading,
  page,
  pageSize,
  sortBy,
  order,
  currentUserId,
  onPageChange,
  onSortChange,
  onEdit,
  onPassword,
  onRoles,
  onLinkEmployee,
  onDelete,
  canUpdate,
  canDelete,
}: UsersTableViewProps) => {
  const columns = useMemo(
    () =>
      userListColumns(
        currentUserId,
        onEdit,
        onPassword,
        onRoles,
        onLinkEmployee,
        onDelete,
        { canUpdate, canDelete }
      ),
    [
      currentUserId,
      onEdit,
      onPassword,
      onRoles,
      onLinkEmployee,
      onDelete,
      canUpdate,
      canDelete,
    ]
  )

  const pagination: PaginationState = {
    pageIndex: Math.max(0, page - 1),
    pageSize,
  }

  const sorting: SortingState = [{ id: sortBy, desc: order === "desc" }]
  const tablePageCount = Math.max(1, meta?.totalPages ?? 1)

  const table = useReactTable<AdminUser>({
    data,
    columns,
    pageCount: tablePageCount,
    state: { pagination, sorting },
    manualPagination: true,
    manualSorting: true,
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(pagination) : updater
      onPageChange(next.pageIndex + 1)
    },
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater
      const first = next[0]
      if (!first) {
        return
      }
      const field = sortFieldFromColumnId(first.id)
      if (!field) {
        return
      }
      onSortChange(field, first.desc ? "desc" : "asc")
    },
    getCoreRowModel: getCoreRowModel(),
  })

  const total = meta?.total ?? 0
  const listPageCount = meta?.totalPages ?? 0

  return (
    <div className="flex flex-col gap-4">
      <div
        className={cn(
          "relative min-h-[200px]",
          isLoading && "pointer-events-none opacity-60"
        )}
      >
        <DataTable table={table} />
      </div>
      {total > 0 ? (
        <p className="text-muted-foreground text-sm">
          {total} user{total !== 1 ? "s" : ""} total
        </p>
      ) : !isLoading ? (
        <p className="text-muted-foreground text-sm">No users match.</p>
      ) : null}
      <ListPagination
        pageCount={listPageCount}
        forcePage={page - 1}
        onPageChange={(p) => onPageChange(p + 1)}
        showSummary
        totalItems={total}
        pageSize={pageSize}
      />
    </div>
  )
}
