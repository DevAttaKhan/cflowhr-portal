export type Actions =
  | "manage"
  | "view"
  | "create"
  | "update"
  | "delete"
  | "approve"
  | "cancel"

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
  | "leave_type"
  | "leave_allocation"
  | "leave_request"
  | "attendance"
  | "attendance_request"
  | "geo_violation"
  | "platform"

export type AbilityRequirement = {
  action: Actions
  subject: Exclude<Subjects, "all">
}
