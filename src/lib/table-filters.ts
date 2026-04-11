import type { FilterFn } from "@tanstack/react-table"

import type { TenantListItem } from "@/types/tenant.interface"

export const tenantGlobalFilterFn: FilterFn<TenantListItem> = (
  row,
  _columnId,
  filterValue
) => {
  const needle = String(filterValue ?? "").trim().toLowerCase()
  if (!needle) {
    return true
  }
  const t = row.original
  const haystack = [
    t.name,
    t.slug,
    t.status,
    t.plan,
    String(t.maxEmployees),
    t.owner?.email ?? "",
    t.owner?.fullName ?? "",
  ]
    .join(" ")
    .toLowerCase()
  return haystack.includes(needle)
}
