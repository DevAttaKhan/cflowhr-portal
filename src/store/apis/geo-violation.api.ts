import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  GeoViolation,
  GeoViolationsListApiResponse,
  GeoViolationsQuery,
  ReviewGeoViolationPayload,
} from "@/types/geo-violation.interface"

export const geoViolationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getGeoViolations: builder.query<GeoViolation[], GeoViolationsQuery | void>({
      query: (params) => {
        if (!params) {
          return { url: "/api/geo-violations", method: "GET" }
        }
        const { isReviewed, ...rest } = params
        return {
          url: "/api/geo-violations",
          method: "GET",
          // Stringify booleans so `false` is not dropped from the query string.
          params: {
            ...rest,
            ...(isReviewed === undefined
              ? {}
              : { isReviewed: isReviewed ? "true" : "false" }),
          },
        }
      },
      transformResponse: (response: GeoViolationsListApiResponse) =>
        response.data,
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.GEO_VIOLATIONS, id: "LIST" }]
        }
        return [
          ...result.map((row) => ({
            type: QueryTags.GEO_VIOLATIONS,
            id: row.id,
          })),
          { type: QueryTags.GEO_VIOLATIONS, id: "LIST" },
        ]
      },
    }),

    getGeoViolationById: builder.query<GeoViolation, number>({
      query: (id) => ({ url: `/api/geo-violations/${id}`, method: "GET" }),
      providesTags: (_result, _error, id) => [
        { type: QueryTags.GEO_VIOLATIONS, id },
      ],
    }),

    reviewGeoViolation: builder.mutation<
      GeoViolation,
      { id: number; body: ReviewGeoViolationPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/geo-violations/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: QueryTags.GEO_VIOLATIONS, id },
        { type: QueryTags.GEO_VIOLATIONS, id: "LIST" },
      ],
    }),
  }),
})

export const {
  useGetGeoViolationsQuery,
  useGetGeoViolationByIdQuery,
  useReviewGeoViolationMutation,
} = geoViolationApi
