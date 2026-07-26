import type {
  AttendanceStatus,
  LocationVerificationStatus,
} from "./attendance.interface"

export type GeoFenceViolationAction = "BLOCK" | "FLAG" | "WARN"

export interface GeoViolationEmployee {
  id: number
  employeeCode: string
  fullName: string
}

export interface GeoViolationWorkLocation {
  id: number
  name: string
}

export interface GeoViolationAttendance {
  id: number
  date: string
  status: AttendanceStatus
}

export interface GeoViolationReviewer {
  id: number
  fullName: string
  email: string
}

export interface GeoViolation {
  id: number
  employeeId: number
  attendanceId: number | null
  attendanceEventId: number | null
  workLocationId: number | null
  violationType: LocationVerificationStatus
  action: GeoFenceViolationAction
  lat: number | null
  lng: number | null
  accuracyMeters: number | null
  distanceMeters: number | null
  isMockGps: boolean
  wifiBssid: string | null
  deviceId: string | null
  selfieUrl: string | null
  isReviewed: boolean
  reviewedById: number | null
  reviewedAt: string | null
  reviewNote: string | null
  occurredAt: string
  employee?: GeoViolationEmployee
  workLocation?: GeoViolationWorkLocation | null
  attendance?: GeoViolationAttendance | null
  reviewedBy?: GeoViolationReviewer | null
}

export type GeoViolationsListApiResponse = {
  data: GeoViolation[]
}

export interface GeoViolationsQuery {
  employeeId?: number
  isReviewed?: boolean
  violationType?: LocationVerificationStatus
  from?: string
  to?: string
}

export interface ReviewGeoViolationPayload {
  isReviewed?: boolean
  reviewNote?: string | null
}
