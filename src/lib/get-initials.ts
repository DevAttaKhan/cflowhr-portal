/** Up to two initials from a display name (or first two chars of email). */
export const getInitials = (name: string): string => {
  const trimmed = name.trim()
  if (!trimmed) {
    return "?"
  }
  const parts = trimmed.split(/\s+/).filter(Boolean)
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase()
  }
  const first = parts[0]![0] ?? ""
  const last = parts[parts.length - 1]![0] ?? ""
  return `${first}${last}`.toUpperCase() || "?"
}
