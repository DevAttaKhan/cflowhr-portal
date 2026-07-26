import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  LeaveType,
  LeaveTypesListApiResponse,
  UpdateLeaveTypePayload,
  UpsertLeaveTypePayload,
} from "@/types/leave-type.interface"

export const leaveTypeApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getLeaveTypes: builder.query<LeaveType[], void>({
      query: () => ({ url: "/api/leave-types", method: "GET" }),
      transformResponse: (response: LeaveTypesListApiResponse) => response.data,
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.LEAVE_TYPES, id: "LIST" }]
        }
        return [
          ...result.map((row) => ({
            type: QueryTags.LEAVE_TYPES,
            id: row.id,
          })),
          { type: QueryTags.LEAVE_TYPES, id: "LIST" },
        ]
      },
    }),

    createLeaveType: builder.mutation<LeaveType, UpsertLeaveTypePayload>({
      query: (body) => ({ url: "/api/leave-types", method: "POST", body }),
      invalidatesTags: [{ type: QueryTags.LEAVE_TYPES, id: "LIST" }],
    }),

    updateLeaveType: builder.mutation<
      LeaveType,
      { id: number; body: UpdateLeaveTypePayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/leave-types/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: QueryTags.LEAVE_TYPES, id },
        { type: QueryTags.LEAVE_TYPES, id: "LIST" },
      ],
    }),

    deleteLeaveType: builder.mutation<void, number>({
      query: (id) => ({ url: `/api/leave-types/${id}`, method: "DELETE" }),
      invalidatesTags: [{ type: QueryTags.LEAVE_TYPES, id: "LIST" }],
    }),
  }),
})

export const {
  useGetLeaveTypesQuery,
  useCreateLeaveTypeMutation,
  useUpdateLeaveTypeMutation,
  useDeleteLeaveTypeMutation,
} = leaveTypeApi
