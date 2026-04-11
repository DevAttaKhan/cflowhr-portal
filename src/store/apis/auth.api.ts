import { apiSlice } from "../api"

import type {
  LoginRequest,
  SuperAdminLoginResponse,
} from "@/types/auth.interface"

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    superAdminLogin: builder.mutation<
      SuperAdminLoginResponse,
      LoginRequest
    >({
      query: (body) => ({
        url: "/api/superadmin-auth/login",
        method: "POST",
        body,
      }),
    }),
  }),
})

export const { useSuperAdminLoginMutation } = authApi
