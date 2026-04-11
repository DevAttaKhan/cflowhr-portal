import type { ReactNode } from "react"
import {
  Building2Icon,
  CreditCardIcon,
  GaugeIcon,
  HomeIcon,
} from "lucide-react"

export type SidebarNavSubItem = {
  title: string
  url: string
}

export type SidebarNavMainItem = {
  title: string
  url: string
  icon: ReactNode
  isActive?: boolean
  items?: SidebarNavSubItem[]
}

export const sidebarNavItems: {
  user: {
    name: string
    email: string
    avatar: string
  }
  navMain: SidebarNavMainItem[]
} = {
  user: {
    name: "Super admin",
    email: "admin@platform.local",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: <HomeIcon />,
      isActive: true,
    },
    {
      title: "Tenants",
      url: "/tenants",
      icon: <Building2Icon />,
      isActive: true,
      items: [
        { title: "All tenants", url: "/tenants" },
        { title: "Create tenant", url: "/tenants/new" },
      ],
    },
    {
      title: "Subscriptions",
      url: "/subscriptions",
      icon: <CreditCardIcon />,
    },
    {
      title: "Plans & limits",
      url: "/plans-limits",
      icon: <GaugeIcon />,
    },
  ],
}
