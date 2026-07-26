import type { AttendanceStatus } from "./attendance.interface"

export interface AttendanceInsightDay {
  date: string
  status: AttendanceStatus
  workMinutes: number | null
  lateMinutes: number
  overtimeMinutes: number
  breakMinutes: number
  checkInAt: string | null
  isSynthetic: boolean
}

export interface AttendanceInsightWeek {
  week: string
  workMinutes: number
  workHours: number
  expectedMinutes: number
  expectedHours: number
}

export interface AttendanceInsightMonth {
  present: number
  late: number
  absent: number
  onLeave: number
  weekend: number
  holiday: number
  workFromHome: number
  halfDay: number
  totalWorkMinutes: number
  totalWorkHours: number
  avgWorkHours: number
  workedDays: number
}

export interface AttendanceInsights {
  daily: AttendanceInsightDay[]
  weekly: AttendanceInsightWeek[]
  month: AttendanceInsightMonth
  expectedWeeklyHours: number
  expectedMonthHours: number
}
