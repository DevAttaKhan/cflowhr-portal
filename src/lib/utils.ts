import { rankItem } from "@tanstack/match-sorter-utils"
import { clsx, type ClassValue } from "clsx"
import type { FilterFn } from "@tanstack/react-table"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const fuzzyFilter: FilterFn<unknown> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })
  return itemRank.passed
}
