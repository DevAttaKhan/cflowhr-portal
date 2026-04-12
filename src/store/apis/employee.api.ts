import { apiSlice } from "../api"
import { QueryTags } from "@/lib/constants"
import type {
  CreateEmployeePayload,
  Employee,
  EmployeeStatusApi,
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
            type: QueryTags.EMPLOYEES,
            id: e.id,
          })),
          { type: QueryTags.EMPLOYEES, id: "LIST" },
        ]
      },
    }),

    getEmployeeById: builder.query<Employee, number>({
      query: (id) => ({ url: `/api/employees/${id}`, method: "GET" }),
      providesTags: (_result, _error, id) => [
        { type: QueryTags.EMPLOYEES, id },
      ],
    }),

    createEmployee: builder.mutation<Employee, CreateEmployeePayload>({
      query: (body) => ({ url: "/api/employees", method: "POST", body }),
      invalidatesTags: (result) => [
        { type: QueryTags.EMPLOYEES, id: "LIST" },
        ...(result ? [{ type: QueryTags.EMPLOYEES, id: result.id }] : []),
      ],
    }),

    updateEmployee: builder.mutation<
      Employee,
      { id: number; body: CreateEmployeePayload }
    >({
      query: ({ id, body }) => ({
        url: `/api/employees/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: QueryTags.EMPLOYEES, id },
        { type: QueryTags.EMPLOYEES, id: "LIST" },
      ],
    }),

    updateEmployeeStatus: builder.mutation<
      Employee,
      { id: number; status: EmployeeStatusApi }
    >({
      query: ({ id, status }) => ({
        url: `/api/employees/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: QueryTags.EMPLOYEES, id },
        { type: QueryTags.EMPLOYEES, id: "LIST" },
      ],
    }),
  }),
})

export const {
  useGetEmployeesPaginatedQuery,
  useGetEmployeeByIdQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useUpdateEmployeeStatusMutation,
} = employeeApi
