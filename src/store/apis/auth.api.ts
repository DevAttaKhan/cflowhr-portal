import { apiSlice } from "../api"

import type {
  LoginRequest,
  TenantUserLoginResponse,
} from "@/types/auth.interface"

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    superAdminLogin: builder.mutation<
      TenantUserLoginResponse,
      LoginRequest
    >({
      query: (body) => ({
        url: "/api/auth/tenant/user/login",
        method: "POST",
        body,
      }),
    }),
  }),
})

export const { useSuperAdminLoginMutation } = authApi
