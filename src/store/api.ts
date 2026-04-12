import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithReauth } from "./base-query-with-reauth"

export const apiSlice = createApi({
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Tenants",
    "Departments",
    "Designations",
    "Shifts",
    "Employees",
    "WorkLocations",
  ],
  endpoints: () => ({}),
})
