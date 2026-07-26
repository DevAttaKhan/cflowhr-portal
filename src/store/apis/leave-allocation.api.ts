import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  BulkAllocatePayload,
  BulkAllocateResult,
  LeaveAllocation,
  LeaveAllocationsListApiResponse,
  LeaveAllocationsQuery,
  UpdateLeaveAllocationPayload,
  UpsertLeaveAllocationPayload,
} from "@/types/leave-allocation.interface"

export const leaveAllocationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getLeaveAllocations: builder.query<
      LeaveAllocation[],
      LeaveAllocationsQuery | void
    >({
      query: (params) => ({
        url: "/api/leave-allocations",
        method: "GET",
        params: params ?? undefined,
      }),
      transformResponse: (response: LeaveAllocationsListApiResponse) =>
        response.data,
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.LEAVE_ALLOCATIONS, id: "LIST" }]
        }
        return [
          ...result.map((row) => ({
            type: QueryTags.LEAVE_ALLOCATIONS,
            id: row.id,
          })),
          { type: QueryTags.LEAVE_ALLOCATIONS, id: "LIST" },
        ]
      },
    }),

    upsertLeaveAllocation: builder.mutation<
      LeaveAllocation,
      UpsertLeaveAllocationPayload
    >({
      query: (body) => ({
        url: "/api/leave-allocations",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        { type: QueryTags.LEAVE_ALLOCATIONS, id: "LIST" },
        { type: QueryTags.LEAVE_REQUESTS, id: "LIST" },
      ],
    }),

    updateLeaveAllocation: builder.mutation<
      LeaveAllocation,
      { id: number; body: UpdateLeaveAllocationPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/leave-allocations/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: QueryTags.LEAVE_ALLOCATIONS, id },
        { type: QueryTags.LEAVE_ALLOCATIONS, id: "LIST" },
      ],
    }),

    bulkAllocateLeave: builder.mutation<BulkAllocateResult, BulkAllocatePayload>(
      {
        query: (body) => ({
          url: "/api/leave-allocations/bulk",
          method: "POST",
          body,
        }),
        invalidatesTags: [{ type: QueryTags.LEAVE_ALLOCATIONS, id: "LIST" }],
      }
    ),
  }),
})

export const {
  useGetLeaveAllocationsQuery,
  useUpsertLeaveAllocationMutation,
  useUpdateLeaveAllocationMutation,
  useBulkAllocateLeaveMutation,
} = leaveAllocationApi
