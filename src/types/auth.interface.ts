export interface User {
  id: number
  email: string
  tenantId: number
  /** Organisation name from the API (login / refresh). */
  tenantName?: string
  type: "tenant-owner" | "user"
  role: Role
}

export interface LoginRequest {
  email: string
  password: string
}

/** Body returned by POST /auth/tenant/user/login (tokens are httpOnly cookies). */
export interface TenantUserLoginResponse {
  id: number
  email: string
  tenantName: string
  tenantId: number
  type: "tenant-owner" | "user"
  role: Role
}

export type Role = {
  id: number,
  tenantId: number,
  name: string,
  description: string,
  isAdmin: boolean,
  permissions: []
}
