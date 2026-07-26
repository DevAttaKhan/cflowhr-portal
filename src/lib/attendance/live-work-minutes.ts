import { differenceInMinutes, parseISO } from "date-fns"

import type { TodayAttendance } from "@/types/attendance.interface"

/** Live net work minutes from check-in, excluding open or completed break. */
export const computeLiveWorkMinutes = (
  today: TodayAttendance,
  nowMs: number
): number => {
  if (today.checkedOut && today.workMinutes != null) {
    return today.workMinutes
  }
  if (!today.checkIn?.timestamp) {
    return 0
  }

  const checkInMs = parseISO(today.checkIn.timestamp).getTime()
  const endMs = today.checkOut?.timestamp
    ? parseISO(today.checkOut.timestamp).getTime()
    : nowMs

  let breakMinutes = 0
  if (today.breakIn?.timestamp) {
    const breakStart = parseISO(today.breakIn.timestamp)
    const breakEnd = today.breakOut?.timestamp
      ? parseISO(today.breakOut.timestamp)
      : today.onBreak
        ? new Date(nowMs)
        : breakStart
    breakMinutes = Math.max(0, differenceInMinutes(breakEnd, breakStart))
  } else if (today.breakMinutes > 0 && today.checkedOut) {
    breakMinutes = today.breakMinutes
  }

  return Math.max(
    0,
    differenceInMinutes(new Date(endMs), new Date(checkInMs)) - breakMinutes
  )
}

/** Live break minutes (completed interval or open break so far). */
export const computeLiveBreakMinutes = (
  today: TodayAttendance,
  nowMs: number
): number => {
  if (!today.breakIn?.timestamp) {
    return today.breakMinutes
  }
  const breakStart = parseISO(today.breakIn.timestamp)
  const breakEnd = today.breakOut?.timestamp
    ? parseISO(today.breakOut.timestamp)
    : today.onBreak
      ? new Date(nowMs)
      : breakStart
  return Math.max(0, differenceInMinutes(breakEnd, breakStart))
}
