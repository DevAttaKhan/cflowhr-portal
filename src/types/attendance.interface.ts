export type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "LATE"
  | "HALF_DAY"
  | "ON_LEAVE"
  | "HOLIDAY"
  | "WEEKEND"
  | "WORK_FROM_HOME"

export type AttendanceEventType =
  | "CHECK_IN"
  | "CHECK_OUT"
  | "BREAK_IN"
  | "BREAK_OUT"

export type AttendanceMethod =
  | "BIOMETRIC"
  | "GPS"
  | "MANUAL"
  | "FACE"
  | "MOBILE"
  | "WEB"
  | "API"
  | "OTHER"

export type LocationVerificationStatus =
  | "VERIFIED"
  | "OUTSIDE_FENCE"
  | "MOCK_GPS_DETECTED"
  | "LOW_ACCURACY"
  | "WIFI_VERIFIED"
  | "UNVERIFIED"

export interface AttendanceEmployeeSummary {
  id: number
  employeeCode: string
  fullName: string
  departmentId?: number | null
}

export interface AttendanceEventWorkLocation {
  id: number
  name: string
}

export interface AttendanceEvent {
  id: number
  timestamp: string
  lat: number | null
  lng: number | null
  accuracyMeters: number | null
  locationName: string | null
  workLocationId: number | null
  verification: LocationVerificationStatus | null
  distanceMeters: number | null
  isMockGps: boolean
  method: AttendanceMethod | null
  deviceId: string | null
  createdAt: string
  workLocation?: AttendanceEventWorkLocation | null
}

export interface AttendanceApprover {
  id: number
  fullName: string
  email: string
}

export interface Attendance {
  id: number
  employeeId: number
  date: string
  status: AttendanceStatus
  workMinutes: number | null
  breakMinutes: number
  overtimeMinutes: number
  lateMinutes: number
  earlyLeaveMinutes: number
  notes: string | null
  approvedById: number | null
  isManualEntry: boolean
  checkInId: number | null
  checkOutId: number | null
  breakInId: number | null
  breakOutId: number | null
  createdAt: string
  updatedAt: string
  employee?: AttendanceEmployeeSummary
  checkIn?: AttendanceEvent | null
  checkOut?: AttendanceEvent | null
  breakIn?: AttendanceEvent | null
  breakOut?: AttendanceEvent | null
  approvedBy?: AttendanceApprover | null
}

export interface TodayShiftSummary {
  startTime: string
  endTime: string
  breakMinutes: number
  expectedWorkMinutes: number
}

export interface TodayAttendance extends Attendance {
  checkedIn: boolean
  checkedOut: boolean
  onBreak: boolean
  nextPunch: AttendanceEventType | null
  shift: TodayShiftSummary | null
}

export interface PunchAttendancePayload {
  type: AttendanceEventType
  lat: number
  lng: number
  accuracyMeters?: number
  isMockGps?: boolean
}

export interface AttendanceRangeQuery {
  from?: string
  to?: string
}

export interface AttendancesQuery extends AttendanceRangeQuery {
  employeeId?: number
  status?: AttendanceStatus
  departmentId?: number
}

export type AttendancesListApiResponse = {
  data: Attendance[]
}

export interface UpdateAttendancePayload {
  notes?: string | null
  status?: AttendanceStatus
}

export interface MeWorkLocation {
  id: number
  name: string
  address: string | null
  lat: number
  lng: number
  radiusMeters: number
  violationAction: "BLOCK" | "FLAG" | "WARN"
  requireSelfie: boolean
  blockMockGps: boolean
  minAccuracyMeters: number
  isActive: boolean
  isPrimary: boolean
  assignedAt: string
}

export type MeWorkLocationsListApiResponse = {
  data: MeWorkLocation[]
}

export interface EmployeeWorkLocationAssignment {
  id: number
  employeeId: number
  workLocationId: number
  isPrimary: boolean
  assignedAt: string
  assignedById: number | null
  workLocation?: {
    id: number
    name: string
    address: string | null
    lat: number
    lng: number
    radiusMeters: number
    violationAction: "BLOCK" | "FLAG" | "WARN"
    requireSelfie: boolean
    blockMockGps: boolean
    minAccuracyMeters: number
    isActive: boolean
  }
  assignedBy?: {
    id: number
    fullName: string
    email: string
  } | null
}

export type EmployeeWorkLocationsListApiResponse = {
  data: EmployeeWorkLocationAssignment[]
}

export interface SetEmployeeWorkLocationsPayload {
  locations: Array<{ workLocationId: number; isPrimary: boolean }>
}
