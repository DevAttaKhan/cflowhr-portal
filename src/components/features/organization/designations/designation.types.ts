import type { Designation } from "@/types/designation.interface"

export type DesignationSheetMode =
  | { type: "create" }
  | { type: "edit"; designation: Designation }

export type DesignationDeleteTarget = { id: number; title: string }
