import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  CreateDepartmentPayload,
  Department,
  UpdateDepartmentPayload,
} from "@/types/department.interface"

export const departmentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDepartments: builder.query<Department[], void>({
      query: () => ({ url: "/api/departments", method: "GET" }),
      providesTags: [QueryTags.DEPARTMENTS],
    }),

    createDepartment: builder.mutation<Department, CreateDepartmentPayload>({
      query: (body) => ({ url: "/api/departments", method: "POST", body }),
      invalidatesTags: [QueryTags.DEPARTMENTS],
    }),

    updateDepartment: builder.mutation<
      Department,
      { id: number; body: UpdateDepartmentPayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/departments/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        QueryTags.DEPARTMENTS,
        { type: QueryTags.DEPARTMENTS, id },
      ],
    }),

    deleteDepartment: builder.mutation<void, number>({
      query: (id) => ({ url: `/api/departments/${id}`, method: "DELETE" }),
      invalidatesTags: [QueryTags.DEPARTMENTS],
    }),
  }),
})

export const {
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} = departmentApi
