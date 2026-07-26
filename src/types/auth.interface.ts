export type RoleScope =
  | "PLATFORM"
  | "HR"
  | "EMPLOYEE"
  | "MANAGER"
  | "FINANCE"
  | "OPERATIONS"
  | "SALES"
  | "ENGINEERING"

export type UserStatus =
  | "PENDING_VERIFICATION"
  | "INVITED"
  | "ACTIVE"
  | "INACTIVE"
  | "SUSPENDED"
  | "LOCKED"

export interface UserRole {
  id: number
  code: string
  name: string
  scope: RoleScope
}

/**
 * Session user returned by POST /api/auth/login and /api/auth/refresh.
 * Tokens live in httpOnly cookies, so they never reach this payload.
 * `permissions` is flattened from every active role the user holds.
 */
export interface User {
  id: number
  email: string
  fullName: string
  status: UserStatus
  roles: UserRole[]
  roleCodes: string[]
  permissions: string[]
  /** Set when this login account is linked to an employee record. */
  employeeId: number | null
  /** True for PLATFORM-scoped roles; the backend lets these bypass permission checks. */
  isSuperAdmin: boolean
}

export interface LoginRequest {
  email: string
  password: string
}

export type LoginResponse = User
