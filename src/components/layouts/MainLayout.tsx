import { useSelector } from "react-redux"
import { Navigate, Outlet } from "react-router"

import { AppSidebar } from "@/components/common/app-sidebar/app-sidebar"
import { SiteHeader } from "@/components/common/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { useGetMeQuery } from "@/store/apis/auth.api"
import type { RootState } from "@/store/store"

export const MainLayout = () => {
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)

  // Refresh permissions into Redux (and CASL) on every authenticated shell mount.
  useGetMeQuery(undefined, { skip: !isLoggedIn })

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="[--header-height:calc(--spacing(14))]">
      <SidebarProvider className="flex flex-col">
        <SiteHeader />
        <div className="flex flex-1">
          <AppSidebar />
          <SidebarInset>
            <Outlet />
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}
