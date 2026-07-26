import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  AdminUser,
  AssignRolePayload,
  CreateUserPayload,
  LinkEmployeePayload,
  PaginatedUsersResponse,
  SetPasswordPayload,
  SoftDeletedUser,
  UpdateUserPayload,
  UsersListQuery,
} from "@/types/user.interface"

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsersPaginated: builder.query<PaginatedUsersResponse, UsersListQuery>({
      query: (params) => ({
        url: "/api/users",
        method: "GET",
        params,
      }),
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.USERS, id: "LIST" }]
        }
        return [
          ...result.data.map((u) => ({ type: QueryTags.USERS, id: u.id })),
          { type: QueryTags.USERS, id: "LIST" },
        ]
      },
    }),

    getUserById: builder.query<AdminUser, number>({
      query: (id) => ({ url: `/api/users/${id}`, method: "GET" }),
      providesTags: (_r, _e, id) => [{ type: QueryTags.USERS, id }],
    }),

    createUser: builder.mutation<AdminUser, CreateUserPayload>({
      query: (body) => ({ url: "/api/users", method: "POST", body }),
      invalidatesTags: (_r, _e, body) => {
        const tags: (
          | typeof QueryTags.EMPLOYEES
          | { type: typeof QueryTags.USERS; id: string | number }
          | { type: typeof QueryTags.EMPLOYEES; id: string | number }
        )[] = [
          { type: QueryTags.USERS, id: "LIST" },
          { type: QueryTags.EMPLOYEES, id: "LIST" },
        ]
        if (body.employeeId != null) {
          tags.push({ type: QueryTags.EMPLOYEES, id: body.employeeId })
        }
        return tags
      },
    }),

    updateUser: builder.mutation<
      AdminUser,
      { id: number; body: UpdateUserPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/users/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: QueryTags.USERS, id },
        { type: QueryTags.USERS, id: "LIST" },
      ],
    }),

    deleteUser: builder.mutation<SoftDeletedUser, number>({
      query: (id) => ({ url: `/api/users/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => [
        { type: QueryTags.USERS, id },
        { type: QueryTags.USERS, id: "LIST" },
      ],
    }),

    setUserPassword: builder.mutation<
      AdminUser,
      { id: number; body: SetPasswordPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/users/${id}/password`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: QueryTags.USERS, id },
        { type: QueryTags.USERS, id: "LIST" },
      ],
    }),

    assignUserRole: builder.mutation<
      AdminUser,
      { id: number; body: AssignRolePayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/users/${id}/roles`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: QueryTags.USERS, id },
        { type: QueryTags.USERS, id: "LIST" },
        QueryTags.ROLES,
      ],
    }),

    revokeUserRole: builder.mutation<
      AdminUser,
      { id: number; roleId: number }
    >({
      query: ({ id, roleId }) => ({
        url: `/api/users/${id}/roles/${roleId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: QueryTags.USERS, id },
        { type: QueryTags.USERS, id: "LIST" },
        QueryTags.ROLES,
      ],
    }),

    linkUserEmployee: builder.mutation<
      AdminUser,
      { id: number; body: LinkEmployeePayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/users/${id}/employee`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_r, _e, { id, body }) => {
        const tags = [
          { type: QueryTags.USERS, id },
          { type: QueryTags.USERS, id: "LIST" },
          { type: QueryTags.EMPLOYEES, id: "LIST" },
        ] as const
        if (body.employeeId != null) {
          return [
            ...tags,
            { type: QueryTags.EMPLOYEES, id: body.employeeId },
          ]
        }
        return [...tags]
      },
    }),
  }),
})

export const {
  useGetUsersPaginatedQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useSetUserPasswordMutation,
  useAssignUserRoleMutation,
  useRevokeUserRoleMutation,
  useLinkUserEmployeeMutation,
} = userApi
