import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  CreateEmployeePayload,
  Employee,
  EmployeesListQuery,
  PaginatedEmployeesResponse,
} from "@/types/employee.interface"

export const employeeApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEmployeesPaginated: builder.query<
      PaginatedEmployeesResponse,
      EmployeesListQuery
    >({
      query: (params) => ({
        url: "/api/employees",
        method: "GET",
        params,
      }),
      providesTags: (result) => {
        if (!result) {
          return [{ type: QueryTags.EMPLOYEES, id: "LIST" }]
        }
        return [
          ...result.data.map((e) => ({
            type: QueryTags.EMPLOYEES as const,
            id: e.id,
          })),
          { type: QueryTags.EMPLOYEES, id: "LIST" },
        ]
      },
    }),

    createEmployee: builder.mutation<Employee, CreateEmployeePayload>({
      query: (body) => ({ url: "/api/employees", method: "POST", body }),
      invalidatesTags: [{ type: QueryTags.EMPLOYEES, id: "LIST" }],
    }),
  }),
})

export const { useGetEmployeesPaginatedQuery, useCreateEmployeeMutation } =
  employeeApi
