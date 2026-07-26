import type { RoleScope, UserStatus } from "@/types/auth.interface"

export type UserSortFieldApi =
  | "email"
  | "fullName"
  | "status"
  | "lastLoginAt"
  | "createdAt"

export type SortOrderApi = "asc" | "desc"

export type MembershipStatusApi =
  | "INVITED"
  | "ACTIVE"
  | "SUSPENDED"
  | "REVOKED"

export interface AdminUserEmployeeSummary {
  id: number
  employeeCode: string
  fullName: string
}

export interface AdminUserRoleSummary {
  id: number
  code: string
  name: string
  scope: RoleScope
}

export interface AdminUserRoleMembership {
  id: number
  userId: number
  roleId: number
  status: MembershipStatusApi
  grantedByUserId: number | null
  grantedAt: string
  expiresAt: string | null
  revokedAt: string | null
  role: AdminUserRoleSummary
}

export interface AdminUser {
  id: number
  email: string
  phone: string | null
  fullName: string
  status: UserStatus
  lastLoginAt: string | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
  employee: AdminUserEmployeeSummary | null
  userRoles: AdminUserRoleMembership[]
}

export interface UsersListMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface PaginatedUsersResponse {
  data: AdminUser[]
  meta: UsersListMeta
}

export interface UsersListQuery {
  page?: number
  limit?: number
  order?: SortOrderApi
  search?: string
  status?: UserStatus
  roleId?: number
  sortBy?: UserSortFieldApi
}

export interface CreateUserPayload {
  email: string
  fullName: string
  phone?: string | null
  password?: string
  roleIds?: number[]
  /** When set, links the new login to this employee atomically. */
  employeeId?: number
}

export interface UpdateUserPayload {
  fullName?: string
  phone?: string | null
  status?: UserStatus
}

export interface SetPasswordPayload {
  password: string
}

export interface AssignRolePayload {
  roleId: number
  expiresAt?: string
}

export interface LinkEmployeePayload {
  employeeId: number | null
}

export interface SoftDeletedUser {
  id: number
  email: string
  deletedAt: string | null
}
