import type { ShiftTemplate } from "@/types/shift.interface"

export type ShiftSheetMode =
  | { type: "create" }
  | { type: "edit"; shift: ShiftTemplate }

export type ShiftDeleteTarget = { id: number; name: string }
