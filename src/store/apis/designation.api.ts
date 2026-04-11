import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  CreateDesignationPayload,
  Designation,
  UpdateDesignationPayload,
} from "@/types/designation.interface"

export const designationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDesignations: builder.query<Designation[], void>({
      query: () => ({ url: "/api/designations", method: "GET" }),
      providesTags: [QueryTags.DESIGNATIONS],
    }),

    createDesignation: builder.mutation<Designation, CreateDesignationPayload>({
      query: (body) => ({ url: "/api/designations", method: "POST", body }),
      invalidatesTags: [QueryTags.DESIGNATIONS],
    }),

    updateDesignation: builder.mutation<
      Designation,
      { id: number; body: UpdateDesignationPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/designations/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        QueryTags.DESIGNATIONS,
        { type: QueryTags.DESIGNATIONS, id },
      ],
    }),

    deleteDesignation: builder.mutation<void, number>({
      query: (id) => ({ url: `/api/designations/${id}`, method: "DELETE" }),
      invalidatesTags: [QueryTags.DESIGNATIONS],
    }),
  }),
})

export const {
  useGetDesignationsQuery,
  useCreateDesignationMutation,
  useUpdateDesignationMutation,
  useDeleteDesignationMutation,
} = designationApi
