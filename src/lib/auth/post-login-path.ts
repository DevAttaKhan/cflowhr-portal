import type { User } from "@/types/auth.interface"

/**
 * Self-service codes granted to the system Employee role.
 * Keep in sync with backend `EMPLOYEE_PERMISSION_CODES`.
 */
export const EMPLOYEE_SHELL_PERMISSIONS = new Set([
  "department:view",
  "designation:view",
  "shift:view",
  "work_location:view",
  "leave_type:view",
  "leave_request:view",
  "leave_request:create",
  "leave_request:cancel",
  "attendance:view",
  "attendance:create",
  "attendance_request:view",
  "attendance_request:create",
  "attendance_request:cancel",
])

/**
 * True when the user has any permission beyond the employee allowlist
 * (or is a PLATFORM super-admin). Those users use the HR/admin shell.
 */
export const isHrShellUser = (user: User): boolean => {
  if (user.isSuperAdmin) {
    return true
  }
  return user.permissions.some(
    (code) => !EMPLOYEE_SHELL_PERMISSIONS.has(code)
  )
}

/**
 * Employee-only users always land on `/me`.
 * HR/admin users land on `/`.
 */
export const postLoginPath = (user: User): string => {
  if (isHrShellUser(user)) {
    return "/"
  }
  return "/me"
}
