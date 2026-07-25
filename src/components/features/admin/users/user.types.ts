import type { AdminUser } from "@/types/user.interface"

export type UserCreateSheetMode = { type: "create" } | null

export type UserEditSheetMode =
  | { type: "edit"; user: AdminUser }
  | null

export type UserPasswordSheetMode =
  | { type: "password"; user: AdminUser }
  | null

export type UserRolesSheetMode =
  | { type: "roles"; user: AdminUser }
  | null

export type UserLinkEmployeeSheetMode =
  | { type: "link"; user: AdminUser }
  | null

export type UserDeleteTarget = { id: number; email: string; fullName: string }
