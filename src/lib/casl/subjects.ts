export type Actions = "manage" | "view" | "create" | "update" | "delete"

export type Subjects =
  | "all"
  | "user"
  | "role"
  | "permission"
  | "employee"
  | "department"
  | "designation"
  | "shift"
  | "work_location"
  | "platform"

export type AbilityRequirement = {
  action: Actions
  subject: Exclude<Subjects, "all">
}
