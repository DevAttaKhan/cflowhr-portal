import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  CreateLeaveRequestPayload,
  LeaveRequest,
  LeaveRequestsListApiResponse,
  LeaveRequestsQuery,
  ReviewLeaveRequestPayload,
} from "@/types/leave-request.interface"

export const leaveRequestApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getLeaveRequests: builder.query<LeaveRequest[], LeaveRequestsQuery | void>({
      query: (params) => ({
        url: "/api/leave-requests",
        method: "GET",
        params: params ?? undefined,
      }),
      transformResponse: (response: LeaveRequestsListApiResponse) =>
        response.data,
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.LEAVE_REQUESTS, id: "LIST" }]
        }
        return [
          ...result.map((row) => ({
            type: QueryTags.LEAVE_REQUESTS,
            id: row.id,
          })),
          { type: QueryTags.LEAVE_REQUESTS, id: "LIST" },
        ]
      },
    }),

    createLeaveRequest: builder.mutation<
      LeaveRequest,
      CreateLeaveRequestPayload
    >({
      query: (body) => ({
        url: "/api/leave-requests",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        { type: QueryTags.LEAVE_REQUESTS, id: "LIST" },
        { type: QueryTags.LEAVE_ALLOCATIONS, id: "LIST" },
        { type: QueryTags.EMPLOYEES, id: "LIST" },
      ],
    }),

    approveLeaveRequest: builder.mutation<
      LeaveRequest,
      { id: number; body?: ReviewLeaveRequestPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/leave-requests/${id}/approve`,
        method: "POST",
        body: body ?? {},
      }),
      invalidatesTags: [
        { type: QueryTags.LEAVE_REQUESTS, id: "LIST" },
        { type: QueryTags.LEAVE_ALLOCATIONS, id: "LIST" },
        { type: QueryTags.EMPLOYEES, id: "LIST" },
      ],
    }),

    rejectLeaveRequest: builder.mutation<
      LeaveRequest,
      { id: number; body?: ReviewLeaveRequestPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/leave-requests/${id}/reject`,
        method: "POST",
        body: body ?? {},
      }),
      invalidatesTags: [{ type: QueryTags.LEAVE_REQUESTS, id: "LIST" }],
    }),

    cancelLeaveRequest: builder.mutation<LeaveRequest, number>({
      query: (id) => ({
        url: `/api/leave-requests/${id}/cancel`,
        method: "POST",
      }),
      invalidatesTags: [
        { type: QueryTags.LEAVE_REQUESTS, id: "LIST" },
        { type: QueryTags.LEAVE_ALLOCATIONS, id: "LIST" },
        { type: QueryTags.EMPLOYEES, id: "LIST" },
      ],
    }),
  }),
})

export const {
  useGetLeaveRequestsQuery,
  useCreateLeaveRequestMutation,
  useApproveLeaveRequestMutation,
  useRejectLeaveRequestMutation,
  useCancelLeaveRequestMutation,
} = leaveRequestApi
