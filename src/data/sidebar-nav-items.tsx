import type { ReactNode } from "react"
import {
  BriefcaseIcon,
  BuildingIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  ClockIcon,
  GaugeIcon,
  HomeIcon,
  KeyRoundIcon,
  LocateIcon,
  MapPinIcon,
  ShieldAlertIcon,
  UsersIcon,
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
  user: { name: string; email: string; avatar: string }
  navMain: SidebarNavMainItem[]
} = {
  user: {
    name: "Tenant user",
    email: "user@company.local",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: <HomeIcon />,
    },
    {
      title: "Employees",
      url: "/employees",
      icon: <UsersIcon />,
      items: [
        { title: "All Employees", url: "/employees" },
        { title: "Add Employee", url: "/employees/new" },
      ],
    },
    {
      title: "Attendance",
      url: "/attendance",
      icon: <ClockIcon />,
      items: [
        { title: "Attendance Log", url: "/attendance" },
        { title: "Requests", url: "/attendance/requests" },
        { title: "Geo Violations", url: "/attendance/violations" },
      ],
    },
    {
      title: "Leave",
      url: "/leave/requests",
      icon: <CalendarDaysIcon />,
      items: [
        { title: "Requests", url: "/leave/requests" },
        { title: "Allocations", url: "/leave/allocations" },
        { title: "Leave Types", url: "/leave/types" },
      ],
    },
    {
      title: "Organization",
      url: "/departments",
      icon: <BuildingIcon />,
      items: [
        { title: "Departments", url: "/departments" },
        { title: "Designations", url: "/designations" },
        { title: "Shifts", url: "/shifts" },
        { title: "Work Locations", url: "/work-locations" },
      ],
    },
    {
      title: "Admin",
      url: "/users",
      icon: <ShieldAlertIcon />,
      items: [
        { title: "Users", url: "/users" },
        { title: "Roles & Permissions", url: "/roles" },
      ],
    },
  ],
}
