import { apiSlice } from "../api"

import type { LoginRequest, LoginResponse } from "@/types/auth.interface"

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: "/api/auth/login",
        method: "POST",
        body,
      }),
    }),
    /** Required to clear the session: the auth cookies are httpOnly. */
    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/api/auth/logout",
        method: "POST",
      }),
    }),
  }),
})

export const { useLoginMutation, useLogoutMutation } = authApi
