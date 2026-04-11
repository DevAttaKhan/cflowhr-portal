import { useSelector } from "react-redux"
import { Navigate, Outlet } from "react-router"

import type { RootState } from "@/store/store"

export const EmptyAuthLayout = () => {
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
