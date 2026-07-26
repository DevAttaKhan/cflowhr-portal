import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  AttendanceRequest,
  AttendanceRequestsListApiResponse,
  AttendanceRequestsQuery,
  CreateAttendanceRequestPayload,
  ReviewAttendanceRequestPayload,
} from "@/types/attendance-request.interface"

export const attendanceRequestApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAttendanceRequests: builder.query<
      AttendanceRequest[],
      AttendanceRequestsQuery | void
    >({
      query: (params) => ({
        url: "/api/attendance-requests",
        method: "GET",
        params: params ?? undefined,
      }),
      transformResponse: (response: AttendanceRequestsListApiResponse) =>
        response.data,
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.ATTENDANCE_REQUESTS, id: "LIST" }]
        }
        return [
          ...result.map((row) => ({
            type: QueryTags.ATTENDANCE_REQUESTS,
            id: row.id,
          })),
          { type: QueryTags.ATTENDANCE_REQUESTS, id: "LIST" },
        ]
      },
    }),

    getAttendanceRequestById: builder.query<AttendanceRequest, number>({
      query: (id) => ({
        url: `/api/attendance-requests/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [
        { type: QueryTags.ATTENDANCE_REQUESTS, id },
      ],
    }),

    createAttendanceRequest: builder.mutation<
      AttendanceRequest,
      CreateAttendanceRequestPayload
    >({
      query: (body) => ({
        url: "/api/attendance-requests",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        { type: QueryTags.ATTENDANCE_REQUESTS, id: "LIST" },
        { type: QueryTags.ATTENDANCES, id: "LIST" },
        { type: QueryTags.ME_ATTENDANCE, id: "LIST" },
      ],
    }),

    approveAttendanceRequest: builder.mutation<
      AttendanceRequest,
      { id: number; body?: ReviewAttendanceRequestPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/attendance-requests/${id}/approve`,
        method: "POST",
        body: body ?? {},
      }),
      invalidatesTags: [
        { type: QueryTags.ATTENDANCE_REQUESTS, id: "LIST" },
        { type: QueryTags.ATTENDANCES, id: "LIST" },
        { type: QueryTags.ME_ATTENDANCE, id: "LIST" },
        { type: QueryTags.ME_ATTENDANCE, id: "TODAY" },
      ],
    }),

    rejectAttendanceRequest: builder.mutation<
      AttendanceRequest,
      { id: number; body?: ReviewAttendanceRequestPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/attendance-requests/${id}/reject`,
        method: "POST",
        body: body ?? {},
      }),
      invalidatesTags: [{ type: QueryTags.ATTENDANCE_REQUESTS, id: "LIST" }],
    }),

    cancelAttendanceRequest: builder.mutation<AttendanceRequest, number>({
      query: (id) => ({
        url: `/api/attendance-requests/${id}/cancel`,
        method: "POST",
      }),
      invalidatesTags: [{ type: QueryTags.ATTENDANCE_REQUESTS, id: "LIST" }],
    }),
  }),
})

export const {
  useGetAttendanceRequestsQuery,
  useGetAttendanceRequestByIdQuery,
  useCreateAttendanceRequestMutation,
  useApproveAttendanceRequestMutation,
  useRejectAttendanceRequestMutation,
  useCancelAttendanceRequestMutation,
} = attendanceRequestApi
