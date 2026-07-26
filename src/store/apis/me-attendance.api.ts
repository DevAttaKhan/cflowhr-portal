import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type { AttendanceInsights } from "@/types/attendance-insights.interface"
import type {
  Attendance,
  AttendanceRangeQuery,
  AttendancesListApiResponse,
  MeWorkLocation,
  MeWorkLocationsListApiResponse,
  PunchAttendancePayload,
  TodayAttendance,
} from "@/types/attendance.interface"

export const meAttendanceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyAttendanceToday: builder.query<TodayAttendance, void>({
      query: () => ({ url: "/api/me/attendance/today", method: "GET" }),
      providesTags: [{ type: QueryTags.ME_ATTENDANCE, id: "TODAY" }],
    }),

    punchMyAttendance: builder.mutation<TodayAttendance, PunchAttendancePayload>(
      {
        query: (body) => ({
          url: "/api/me/attendance/punch",
          method: "POST",
          body,
        }),
        invalidatesTags: [
          { type: QueryTags.ME_ATTENDANCE, id: "TODAY" },
          { type: QueryTags.ME_ATTENDANCE, id: "LIST" },
          { type: QueryTags.ME_ATTENDANCE, id: "INSIGHTS" },
        ],
      }
    ),

    getMyAttendanceRange: builder.query<Attendance[], AttendanceRangeQuery>({
      query: (params) => ({
        url: "/api/me/attendance",
        method: "GET",
        params,
      }),
      transformResponse: (response: AttendancesListApiResponse) =>
        response.data,
      providesTags: [{ type: QueryTags.ME_ATTENDANCE, id: "LIST" }],
    }),

    getMyAttendanceInsights: builder.query<
      AttendanceInsights,
      AttendanceRangeQuery
    >({
      query: (params) => ({
        url: "/api/me/attendance/insights",
        method: "GET",
        params,
      }),
      providesTags: [{ type: QueryTags.ME_ATTENDANCE, id: "INSIGHTS" }],
    }),

    getMyWorkLocations: builder.query<MeWorkLocation[], void>({
      query: () => ({ url: "/api/me/work-locations", method: "GET" }),
      transformResponse: (response: MeWorkLocationsListApiResponse) =>
        response.data,
      providesTags: [{ type: QueryTags.ME_ATTENDANCE, id: "LOCATIONS" }],
    }),
  }),
})

export const {
  useGetMyAttendanceTodayQuery,
  usePunchMyAttendanceMutation,
  useGetMyAttendanceRangeQuery,
  useGetMyAttendanceInsightsQuery,
  useGetMyWorkLocationsQuery,
} = meAttendanceApi
