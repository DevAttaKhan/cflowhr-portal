import type { Department } from "@/types/department.interface"

export type DepartmentSheetMode =
  | { type: "create" }
  | { type: "edit"; department: Department }
