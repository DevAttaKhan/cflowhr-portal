import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  CreateRolePayload,
  Role,
  SetRolePermissionsPayload,
  UpdateRolePayload,
} from "@/types/role.interface"

export const roleApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoles: builder.query<Role[], void>({
      query: () => ({ url: "/api/roles", method: "GET" }),
      providesTags: [QueryTags.ROLES],
    }),

    getRoleById: builder.query<Role, number>({
      query: (id) => ({ url: `/api/roles/${id}`, method: "GET" }),
      providesTags: (_r, _e, id) => [{ type: QueryTags.ROLES, id }],
    }),

    createRole: builder.mutation<Role, CreateRolePayload>({
      query: (body) => ({ url: "/api/roles", method: "POST", body }),
      invalidatesTags: [QueryTags.ROLES],
    }),

    updateRole: builder.mutation<
      Role,
      { id: number; body: UpdateRolePayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/roles/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        QueryTags.ROLES,
        { type: QueryTags.ROLES, id },
      ],
    }),

    setRolePermissions: builder.mutation<
      Role,
      { id: number; body: SetRolePermissionsPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/roles/${id}/permissions`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        QueryTags.ROLES,
        { type: QueryTags.ROLES, id },
      ],
    }),

    deleteRole: builder.mutation<void, number>({
      query: (id) => ({ url: `/api/roles/${id}`, method: "DELETE" }),
      invalidatesTags: [QueryTags.ROLES],
    }),
  }),
})

export const {
  useGetRolesQuery,
  useGetRoleByIdQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useSetRolePermissionsMutation,
  useDeleteRoleMutation,
} = roleApi
