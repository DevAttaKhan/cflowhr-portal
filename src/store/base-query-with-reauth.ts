import { fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query"

import { logout } from "./slices/auth.slice"

const baseUrl = import.meta.env.VITE_API_URL as string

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
  pathname.includes("/auth/tenant/user/login") ||
  pathname.includes("/auth/tenant/user/refresh")

let refreshInFlight: Promise<boolean> | null = null

const refreshSession = (): Promise<boolean> => {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${baseUrl}/api/auth/tenant/user/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then((res) => res.ok)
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
  const ok = await refreshSession()
  if (!ok) {
    api.dispatch(logout())
    return result
  }
  return rawBaseQuery(args, api, extraOptions)
}
