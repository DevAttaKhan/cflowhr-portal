import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithReauth } from "./base-query-with-reauth"

export const apiSlice = createApi({
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Departments",
    "Designations",
    "Shifts",
    "Employees",
    "WorkLocations",
    "Users",
    "Roles",
    "Permissions",
    "LeaveTypes",
    "LeaveAllocations",
    "LeaveRequests",
    "Attendances",
    "AttendanceRequests",
    "GeoViolations",
    "MeAttendance",
  ],
  endpoints: () => ({}),
})
