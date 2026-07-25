import type { Role } from "@/types/role.interface"

export type RoleSheetMode =
  | { type: "create" }
  | { type: "edit"; role: Role }

export type RolePermissionsMode = { role: Role } | null

export type RoleDeleteTarget = { id: number; name: string }
