import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  Attendance,
  AttendancesListApiResponse,
  AttendancesQuery,
  UpdateAttendancePayload,
} from "@/types/attendance.interface"

export const attendanceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAttendances: builder.query<Attendance[], AttendancesQuery | void>({
      query: (params) => ({
        url: "/api/attendances",
        method: "GET",
        params: params ?? undefined,
      }),
      transformResponse: (response: AttendancesListApiResponse) =>
        response.data,
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.ATTENDANCES, id: "LIST" }]
        }
        return [
          ...result.map((row) => ({
            type: QueryTags.ATTENDANCES,
            id: row.id,
          })),
          { type: QueryTags.ATTENDANCES, id: "LIST" },
        ]
      },
    }),

    getAttendanceById: builder.query<Attendance, number>({
      query: (id) => ({ url: `/api/attendances/${id}`, method: "GET" }),
      providesTags: (_result, _error, id) => [
        { type: QueryTags.ATTENDANCES, id },
      ],
    }),

    updateAttendance: builder.mutation<
      Attendance,
      { id: number; body: UpdateAttendancePayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/attendances/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: QueryTags.ATTENDANCES, id },
        { type: QueryTags.ATTENDANCES, id: "LIST" },
      ],
    }),
  }),
})

export const {
  useGetAttendancesQuery,
  useGetAttendanceByIdQuery,
  useUpdateAttendanceMutation,
} = attendanceApi
