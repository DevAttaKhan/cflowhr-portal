import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  UpsertWorkLocationPayload,
  WorkLocation,
  WorkLocationsListApiResponse,
} from "@/types/work-location.interface"

export const workLocationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getWorkLocations: builder.query<WorkLocation[], void>({
      query: () => ({
        url: "/api/work-locations",
        method: "GET",
      }),
      transformResponse: (response: WorkLocationsListApiResponse) =>
        response.data,
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.WORK_LOCATIONS, id: "LIST" }]
        }
        return [
          ...result.map((row) => ({
            type: QueryTags.WORK_LOCATIONS,
            id: row.id,
          })),
          { type: QueryTags.WORK_LOCATIONS, id: "LIST" },
        ]
      },
    }),

    getWorkLocationById: builder.query<WorkLocation, number>({
      query: (id) => ({ url: `/api/work-locations/${id}`, method: "GET" }),
      providesTags: (_result, _error, id) => [
        { type: QueryTags.WORK_LOCATIONS, id },
      ],
    }),

    createWorkLocation: builder.mutation<WorkLocation, UpsertWorkLocationPayload>(
      {
        query: (body) => ({
          url: "/api/work-locations",
          method: "POST",
          body,
        }),
        invalidatesTags: (result) => [
          { type: QueryTags.WORK_LOCATIONS, id: "LIST" },
          ...(result
            ? [{ type: QueryTags.WORK_LOCATIONS, id: result.id }]
            : []),
        ],
      },
    ),

    updateWorkLocation: builder.mutation<
      WorkLocation,
      { id: number; body: UpsertWorkLocationPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/work-locations/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: QueryTags.WORK_LOCATIONS, id },
        { type: QueryTags.WORK_LOCATIONS, id: "LIST" },
      ],
    }),

    deleteWorkLocation: builder.mutation<void, number>({
      query: (id) => ({
        url: `/api/work-locations/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: QueryTags.WORK_LOCATIONS, id },
        { type: QueryTags.WORK_LOCATIONS, id: "LIST" },
      ],
    }),
  }),
})

export const {
  useGetWorkLocationsQuery,
  useGetWorkLocationByIdQuery,
  useCreateWorkLocationMutation,
  useUpdateWorkLocationMutation,
  useDeleteWorkLocationMutation,
} = workLocationApi
