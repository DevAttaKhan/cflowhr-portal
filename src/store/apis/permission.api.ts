import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type { Permission } from "@/types/permission.interface"

export const permissionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPermissions: builder.query<Permission[], void>({
      query: () => ({ url: "/api/permissions", method: "GET" }),
      providesTags: [QueryTags.PERMISSIONS],
    }),
  }),
})

export const { useGetPermissionsQuery } = permissionApi
