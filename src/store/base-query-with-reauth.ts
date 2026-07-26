import { fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query"

import type { User } from "@/types/auth.interface"

import { logout, setUser } from "./slices/auth.slice"

const baseUrl = import.meta.env.VITE_API_URL

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  credentials: "include",
  prepareHeaders: (headers) => {
    headers.set("Content-Type", "application/json")
    headers.set("Accept", "*/*")
    return headers
  },
})

const getRequestPath = (args: FetchArgs): string => {
  const raw = typeof args === "string" ? args : args.url
  try {
    return new URL(raw, baseUrl).pathname
  } catch {
    return raw.split("?")[0] ?? raw
  }
}

const isPublicAuthPath = (pathname: string): boolean =>
  pathname.includes("/auth/login") ||
  pathname.includes("/auth/refresh") ||
  pathname.includes("/auth/logout")

let refreshInFlight: Promise<User | null> | null = null

const refreshSession = (): Promise<User | null> => {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${baseUrl}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then(async (res) => {
        if (!res.ok) {
          return null
        }
        return (await res.json()) as User
      })
      .finally(() => {
        refreshInFlight = null
      })
  }
  return refreshInFlight
}

export const baseQueryWithReauth: BaseQueryFn<
  FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const skipRefresh = isPublicAuthPath(getRequestPath(args))
  const result = await rawBaseQuery(args, api, extraOptions)
  if (result.error?.status !== 401 || skipRefresh) {
    return result
  }
  const user = await refreshSession()
  if (!user) {
    api.dispatch(logout())
    return result
  }
  api.dispatch(setUser(user))
  return rawBaseQuery(args, api, extraOptions)
}
