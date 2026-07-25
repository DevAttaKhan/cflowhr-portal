import type { RoleScope } from "@/types/auth.interface"

export type RecordStatusApi = "ACTIVE" | "INACTIVE" | "ARCHIVED"

export interface RolePermissionSummary {
  id: number
  code: string
  resource: string
  action: string
}

export interface RolePermissionGrant {
  roleId: number
  permissionId: number
  grantedAt: string
  permission: RolePermissionSummary
}

export interface Role {
  id: number
  code: string
  name: string
  description: string | null
  scope: RoleScope
  isSystem: boolean
  status: RecordStatusApi
  createdAt: string
  updatedAt: string
  permissions: RolePermissionGrant[]
  _count: { users: number }
}

export interface CreateRolePayload {
  code: string
  name: string
  description?: string | null
  scope: RoleScope
  permissionIds?: number[]
}

export interface UpdateRolePayload {
  name?: string
  description?: string | null
  scope?: RoleScope
  status?: RecordStatusApi
}

export interface SetRolePermissionsPayload {
  permissionIds: number[]
}
