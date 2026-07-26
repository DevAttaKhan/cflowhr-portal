export const PermissionCodes = {
  PLATFORM_MANAGE: "platform:manage",

  USER_VIEW: "user:view",
  USER_CREATE: "user:create",
  USER_UPDATE: "user:update",
  USER_DELETE: "user:delete",

  ROLE_VIEW: "role:view",
  ROLE_CREATE: "role:create",
  ROLE_UPDATE: "role:update",
  ROLE_DELETE: "role:delete",

  PERMISSION_VIEW: "permission:view",

  DEPARTMENT_VIEW: "department:view",
  DEPARTMENT_CREATE: "department:create",
  DEPARTMENT_UPDATE: "department:update",
  DEPARTMENT_DELETE: "department:delete",

  DESIGNATION_VIEW: "designation:view",
  DESIGNATION_CREATE: "designation:create",
  DESIGNATION_UPDATE: "designation:update",
  DESIGNATION_DELETE: "designation:delete",

  SHIFT_VIEW: "shift:view",
  SHIFT_CREATE: "shift:create",
  SHIFT_UPDATE: "shift:update",
  SHIFT_DELETE: "shift:delete",

  EMPLOYEE_VIEW: "employee:view",
  EMPLOYEE_CREATE: "employee:create",
  EMPLOYEE_UPDATE: "employee:update",
  EMPLOYEE_DELETE: "employee:delete",

  WORK_LOCATION_VIEW: "work_location:view",
  WORK_LOCATION_CREATE: "work_location:create",
  WORK_LOCATION_UPDATE: "work_location:update",
  WORK_LOCATION_DELETE: "work_location:delete",
} as const

export type PermissionCode =
  (typeof PermissionCodes)[keyof typeof PermissionCodes]
