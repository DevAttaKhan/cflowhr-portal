import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  CreateShiftPayload,
  ShiftTemplate,
  UpdateShiftPayload,
} from "@/types/shift.interface"

export const shiftApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getShifts: builder.query<ShiftTemplate[], void>({
      query: () => ({ url: "/api/shifts", method: "GET" }),
      providesTags: [QueryTags.SHIFTS],
    }),

    createShift: builder.mutation<ShiftTemplate, CreateShiftPayload>({
      query: (body) => ({ url: "/api/shifts", method: "POST", body }),
      invalidatesTags: [QueryTags.SHIFTS],
    }),

    updateShift: builder.mutation<
      ShiftTemplate,
      { id: number; body: UpdateShiftPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/shifts/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        QueryTags.SHIFTS,
        { type: QueryTags.SHIFTS, id },
      ],
    }),

    deleteShift: builder.mutation<void, number>({
      query: (id) => ({ url: `/api/shifts/${id}`, method: "DELETE" }),
      invalidatesTags: [QueryTags.SHIFTS],
    }),
  }),
})

export const {
  useGetShiftsQuery,
  useCreateShiftMutation,
  useUpdateShiftMutation,
  useDeleteShiftMutation,
} = shiftApi
