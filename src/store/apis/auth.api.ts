import { apiSlice } from "../api"
import { setUser } from "../slices/auth.slice"

import type { LoginRequest, LoginResponse, User } from "@/types/auth.interface"

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: "/api/auth/login",
        method: "POST",
        body,
      }),
    }),
    /** Reloads roles/permissions into Redux for the CASL ability layer. */
    getMe: builder.query<User, void>({
      query: () => ({
        url: "/api/auth/me",
        method: "GET",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(setUser(data))
        } catch {
          // Leave existing session; MainLayout / reauth handle logout on 401.
        }
      },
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

export const { useLoginMutation, useLogoutMutation, useGetMeQuery } = authApi
