import * as React from "react"
import { useSelector } from "react-redux"
import { Link } from "react-router"

import { NavMain } from "./nav-main"
import { NavUser } from "./nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { sidebarNavItems } from "@/data/sidebar-nav-items"
import type { RootState } from "@/store/store"
import { Building2Icon } from "lucide-react"

export const AppSidebar = ({
  ...props
}: React.ComponentProps<typeof Sidebar>) => {
  const authUser = useSelector((state: RootState) => state.auth.user)

  const userBlock = {
    name: authUser?.email?.split("@")[0] ?? sidebarNavItems.user.name,
    email: authUser?.email ?? sidebarNavItems.user.email,
    avatar: sidebarNavItems.user.avatar,
  }

  const tenantHeading = authUser?.tenantName?.trim()
    ? authUser.tenantName.trim()
    : "HRMS"

  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Building2Icon className="size-4" aria-hidden />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium capitalize">{tenantHeading}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    HR management
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={sidebarNavItems.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userBlock} />
      </SidebarFooter>
    </Sidebar>
  )
}
