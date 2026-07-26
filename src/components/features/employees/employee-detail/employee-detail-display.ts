import { format } from "date-fns"

import type { EmployeeStatusApi } from "@/types/employee.interface"

export const formatEmployeeDate = (iso: string | null | undefined): string => {
  if (!iso) return "—"
  try {
    return format(new Date(iso), "MMM d, yyyy")
  } catch {
    return "—"
  }
}

export const formatEnumLabel = (
  value: string | null | undefined
): string => {
  if (!value) {
    return "—"
  }
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export const formatSalaryDisplay = (
  amount: number,
  currency: string,
): string => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency.length === 3 ? currency : "PKR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${amount} ${currency}`
  }
}

export const employeeStatusBadgeVariant = (
  status: EmployeeStatusApi,
): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case "ACTIVE":
      return "default"
    case "ON_LEAVE":
      return "secondary"
    case "SUSPENDED":
    case "TERMINATED":
      return "destructive"
    default:
      return "outline"
  }
}

export const initialsFromName = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
