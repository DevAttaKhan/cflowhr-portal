import { apiSlice } from "../api"

import { QueryTags } from "@/lib/constants"
import type {
  CreateTenantPayload,
  TenantListItem,
  UpdateTenantPayload,
} from "@/types/tenant.interface"

export const tenantApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTenants: builder.query<TenantListItem[], void>({
      query: () => ({
        url: "/api/tenants",
        method: "GET",
      }),
      providesTags: [QueryTags.TENANTS],
    }),
    getTenant: builder.query<TenantListItem, number>({
      query: (id) => ({
        url: `/api/tenants/${id}`,
        method: "GET",
      }),
      providesTags: (_r, _e, id) => [{ type: QueryTags.TENANTS, id }],
    }),
    createTenant: builder.mutation<unknown, CreateTenantPayload>({
      query: (body) => ({
        url: "/api/tenants",
        method: "POST",
        body,
      }),
      invalidatesTags: [QueryTags.TENANTS],
    }),
    updateTenant: builder.mutation<
      TenantListItem,
      { id: number; body: UpdateTenantPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/tenants/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        QueryTags.TENANTS,
        { type: QueryTags.TENANTS, id },
      ],
    }),
    deleteTenant: builder.mutation<void, number>({
      query: (id) => ({
        url: `/api/tenants/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [QueryTags.TENANTS],
    }),
  }),
})

export const {
  useGetTenantsQuery,
  useGetTenantQuery,
  useCreateTenantMutation,
  useUpdateTenantMutation,
  useDeleteTenantMutation,
} = tenantApi
