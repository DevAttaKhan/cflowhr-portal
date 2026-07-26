import { format, parseISO } from "date-fns"

import type {
  AttendanceInsightDay,
  AttendanceInsightWeek,
} from "@/types/attendance-insights.interface"
import type { AttendanceStatus } from "@/types/attendance.interface"

export type ComputedAttendanceHighlights = {
  punctualityPercent: number | null
  onTimeDays: number
  lateDays: number
  presentDays: number
  absentDays: number
  leaveDays: number
  loggedMonthHours: number
  expectedMonthHours: number
  monthProgressPercent: number
  monthHoursRemaining: number
  avgCheckInLabel: string | null
  onTimeStreak: number
  overtimeHours: number
  avgBreakMinutes: number | null
  thisWeekHours: number
  lastWeekHours: number | null
  weekDeltaHours: number | null
  bestDayHours: number | null
  shortestDayHours: number | null
}

const currentIsoWeekKey = (todayKey: string): string => {
  const d = parseISO(todayKey)
  const day = d.getUTCDay() === 0 ? 7 : d.getUTCDay()
  const thursday = new Date(d)
  thursday.setUTCDate(d.getUTCDate() + 4 - day)
  const year = thursday.getUTCFullYear()
  const yearStart = new Date(Date.UTC(year, 0, 1))
  const week =
    Math.floor((thursday.getTime() - yearStart.getTime()) / 86_400_000 / 7) + 1
  return `${year}-W${String(week).padStart(2, "0")}`
}

const isOnTimeStatus = (status: AttendanceStatus) =>
  status === "PRESENT" ||
  status === "WORK_FROM_HOME" ||
  status === "HALF_DAY"

export const computeAttendanceHighlights = (
  daily: AttendanceInsightDay[],
  weekly: AttendanceInsightWeek[],
  expectedMonthHours: number,
  todayKey: string
): ComputedAttendanceHighlights => {
  let onTimeDays = 0
  let lateDays = 0
  let presentDays = 0
  let absentDays = 0
  let leaveDays = 0
  let loggedMinutes = 0
  let overtimeMinutes = 0
  let breakSum = 0
  let breakCount = 0
  const checkInMinutes: number[] = []
  const workedDayHours: number[] = []

  for (const day of daily) {
    if (day.date > todayKey) {
      continue
    }

    switch (day.status) {
      case "PRESENT":
      case "WORK_FROM_HOME":
      case "HALF_DAY":
        onTimeDays += 1
        presentDays += 1
        break
      case "LATE":
        lateDays += 1
        presentDays += 1
        break
      case "ABSENT":
        absentDays += 1
        break
      case "ON_LEAVE":
        leaveDays += 1
        break
      default:
        break
    }

    if (day.workMinutes != null && day.workMinutes > 0) {
      loggedMinutes += day.workMinutes
      workedDayHours.push(day.workMinutes / 60)
    }
    overtimeMinutes += day.overtimeMinutes ?? 0
    if (day.breakMinutes > 0) {
      breakSum += day.breakMinutes
      breakCount += 1
    }
    if (day.checkInAt) {
      const ts = parseISO(day.checkInAt)
      checkInMinutes.push(ts.getHours() * 60 + ts.getMinutes())
    }
  }

  const punctualityDenom = onTimeDays + lateDays
  const punctualityPercent =
    punctualityDenom > 0
      ? Math.round((onTimeDays / punctualityDenom) * 100)
      : null

  const loggedMonthHours = Math.round((loggedMinutes / 60) * 100) / 100
  const monthProgressPercent =
    expectedMonthHours > 0
      ? Math.min(999, Math.round((loggedMonthHours / expectedMonthHours) * 100))
      : 0
  const monthHoursRemaining = Math.max(
    0,
    Math.round((expectedMonthHours - loggedMonthHours) * 10) / 10
  )

  let avgCheckInLabel: string | null = null
  if (checkInMinutes.length > 0) {
    const avg = Math.round(
      checkInMinutes.reduce((sum, m) => sum + m, 0) / checkInMinutes.length
    )
    const hours = Math.floor(avg / 60)
    const minutes = avg % 60
    const date = new Date()
    date.setHours(hours, minutes, 0, 0)
    avgCheckInLabel = format(date, "h:mm a")
  }

  // Current on-time streak walking backward from today
  let onTimeStreak = 0
  const pastDays = [...daily]
    .filter((day) => day.date <= todayKey)
    .sort((a, b) => b.date.localeCompare(a.date))
  for (const day of pastDays) {
    if (
      day.status === "WEEKEND" ||
      day.status === "HOLIDAY" ||
      day.status === "ON_LEAVE"
    ) {
      continue
    }
    if (isOnTimeStatus(day.status)) {
      onTimeStreak += 1
      continue
    }
    break
  }

  const isoWeek = currentIsoWeekKey(todayKey)
  const thisWeekIndex = weekly.findIndex((week) => week.week === isoWeek)
  const thisWeek =
    thisWeekIndex >= 0 ? weekly[thisWeekIndex] : weekly[weekly.length - 1]
  const lastWeek =
    thisWeekIndex > 0
      ? weekly[thisWeekIndex - 1]
      : weekly.length >= 2
        ? weekly[weekly.length - 2]
        : null

  const thisWeekHours = thisWeek?.workHours ?? 0
  const lastWeekHours = lastWeek?.workHours ?? null
  const weekDeltaHours =
    lastWeekHours != null
      ? Math.round((thisWeekHours - lastWeekHours) * 10) / 10
      : null

  const bestDayHours =
    workedDayHours.length > 0
      ? Math.round(Math.max(...workedDayHours) * 10) / 10
      : null
  const shortestDayHours =
    workedDayHours.length > 0
      ? Math.round(Math.min(...workedDayHours) * 10) / 10
      : null

  return {
    punctualityPercent,
    onTimeDays,
    lateDays,
    presentDays,
    absentDays,
    leaveDays,
    loggedMonthHours,
    expectedMonthHours,
    monthProgressPercent,
    monthHoursRemaining,
    avgCheckInLabel,
    onTimeStreak,
    overtimeHours: Math.round((overtimeMinutes / 60) * 10) / 10,
    avgBreakMinutes:
      breakCount > 0 ? Math.round(breakSum / breakCount) : null,
    thisWeekHours,
    lastWeekHours,
    weekDeltaHours,
    bestDayHours,
    shortestDayHours,
  }
}
