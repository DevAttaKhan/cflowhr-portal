import type { AttendanceStatus } from "./attendance.interface"

export type AttendanceRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"

export type AttendanceRequestType =
  | "MISSING_CHECKIN"
  | "MISSING_CHECKOUT"
  | "WRONG_TIME"
  | "FULL_DAY_ABSENT"
  | "WORK_FROM_HOME"

export interface AttendanceRequestEmployee {
  id: number
  employeeCode: string
  fullName: string
}

export interface AttendanceRequestAttendance {
  id: number
  date: string
  status: AttendanceStatus
  workMinutes: number | null
}

export interface AttendanceRequestReviewer {
  id: number
  fullName: string
  email: string
}

export interface AttendanceRequest {
  id: number
  employeeId: number
  attendanceDate: string
  requestType: AttendanceRequestType
  requestedCheckIn: string | null
  requestedCheckOut: string | null
  attendanceId: number | null
  reason: string
  supportingDoc: string | null
  status: AttendanceRequestStatus
  reviewedById: number | null
  reviewedAt: string | null
  reviewerNote: string | null
  appliedCheckIn: string | null
  appliedCheckOut: string | null
  createdAt: string
  updatedAt: string
  employee?: AttendanceRequestEmployee
  attendance?: AttendanceRequestAttendance | null
  reviewedBy?: AttendanceRequestReviewer | null
}

export type AttendanceRequestsListApiResponse = {
  data: AttendanceRequest[]
}

export interface AttendanceRequestsQuery {
  status?: AttendanceRequestStatus
  requestType?: AttendanceRequestType
  employeeId?: number
  from?: string
  to?: string
}

export interface CreateAttendanceRequestPayload {
  employeeId?: number
  attendanceDate: string
  requestType: AttendanceRequestType
  requestedCheckIn?: string
  requestedCheckOut?: string
  reason: string
  supportingDoc?: string | null
}

export interface ReviewAttendanceRequestPayload {
  reviewerNote?: string | null
}
