export const formatMinutesAsHours = (minutes: number | null | undefined): string => {
  if (minutes == null) {
    return "—"
  }
  const hours = minutes / 60
  return `${hours.toFixed(1)}h`
}

export const formatMinutesClock = (minutes: number | null | undefined): string => {
  if (minutes == null) {
    return "—"
  }
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h}h ${m}m`
}
