import {
  AbilityBuilder,
  createMongoAbility,
  type CreateAbility,
  type MongoAbility,
} from "@casl/ability"

import type { User } from "@/types/auth.interface"

import type { Actions, Subjects } from "./subjects"

export type AppAbility = MongoAbility<[Actions, Subjects]>

const createAppAbility = createMongoAbility as CreateAbility<AppAbility>

const isActions = (value: string): value is Actions =>
  value === "manage" ||
  value === "view" ||
  value === "create" ||
  value === "update" ||
  value === "delete" ||
  value === "approve" ||
  value === "cancel"

const isSubjects = (value: string): value is Subjects =>
  value === "all" ||
  value === "user" ||
  value === "role" ||
  value === "permission" ||
  value === "employee" ||
  value === "department" ||
  value === "designation" ||
  value === "shift" ||
  value === "work_location" ||
  value === "leave_type" ||
  value === "leave_allocation" ||
  value === "leave_request" ||
  value === "attendance" ||
  value === "attendance_request" ||
  value === "geo_violation" ||
  value === "platform"

/**
 * Builds a CASL ability from the session user. PLATFORM-scoped users
 * (`isSuperAdmin`) get `manage`/`all`, matching backend PermissionsGuard.
 */
export const defineAbilityFor = (user: User | null | undefined): AppAbility => {
  const { can, build } = new AbilityBuilder<AppAbility>(createAppAbility)

  if (!user) {
    return build()
  }

  if (user.isSuperAdmin) {
    can("manage", "all")
    return build()
  }

  for (const code of user.permissions) {
    const [rawSubject, rawAction] = code.split(":")
    if (!rawSubject || !rawAction) {
      continue
    }
    if (!isSubjects(rawSubject) || !isActions(rawAction)) {
      continue
    }
    can(rawAction, rawSubject)
  }

  return build()
}
