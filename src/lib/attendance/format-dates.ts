import { format, parseISO } from "date-fns"

export const formatAttendanceDate = (value: string | null | undefined): string => {
  if (!value) {
    return "—"
  }
  try {
    return format(parseISO(value), "MMM d, yyyy")
  } catch {
    return value
  }
}

export const formatAttendanceTime = (value: string | null | undefined): string => {
  if (!value) {
    return "—"
  }
  try {
    return format(parseISO(value), "h:mm a")
  } catch {
    return value
  }
}

export const formatAttendanceDateTime = (
  value: string | null | undefined
): string => {
  if (!value) {
    return "—"
  }
  try {
    return format(parseISO(value), "MMM d, yyyy h:mm a")
  } catch {
    return value
  }
}
