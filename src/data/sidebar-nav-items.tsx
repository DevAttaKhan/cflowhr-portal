import type { ReactNode } from "react"
import {
  BuildingIcon,
  CalendarDaysIcon,
  ClockIcon,
  HomeIcon,
  ShieldAlertIcon,
  UsersIcon,
} from "lucide-react"

import type { AbilityRequirement } from "@/lib/casl/subjects"

export type SidebarNavSubItem = {
  title: string
  url: string
  ability?: AbilityRequirement
}

export type SidebarNavMainItem = {
  title: string
  url: string
  icon: ReactNode
  isActive?: boolean
  ability?: AbilityRequirement
  items?: SidebarNavSubItem[]
}

export const sidebarNavItems: {
  user: { name: string; email: string; avatar: string }
  navMain: SidebarNavMainItem[]
} = {
  user: {
    name: "Signed in user",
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
      ability: { action: "view", subject: "employee" },
      items: [
        {
          title: "All Employees",
          url: "/employees",
          ability: { action: "view", subject: "employee" },
        },
        {
          title: "Add Employee",
          url: "/employees/new",
          ability: { action: "create", subject: "employee" },
        },
      ],
    },
    {
      title: "Attendance",
      url: "/attendance",
      icon: <ClockIcon />,
      items: [
        {
          title: "Attendance Log",
          url: "/attendance",
          ability: { action: "view", subject: "attendance" },
        },
        {
          title: "Requests",
          url: "/attendance/requests",
          ability: { action: "view", subject: "attendance_request" },
        },
        {
          title: "Geo Violations",
          url: "/attendance/violations",
          ability: { action: "view", subject: "geo_violation" },
        },
      ],
    },
    {
      title: "Leave",
      url: "/leave/requests",
      icon: <CalendarDaysIcon />,
      items: [
        {
          title: "Requests",
          url: "/leave/requests",
          ability: { action: "view", subject: "leave_request" },
        },
        {
          title: "Allocations",
          url: "/leave/allocations",
          ability: { action: "view", subject: "leave_allocation" },
        },
        {
          title: "Leave Types",
          url: "/leave/types",
          ability: { action: "view", subject: "leave_type" },
        },
      ],
    },
    {
      title: "Organization",
      url: "/departments",
      icon: <BuildingIcon />,
      items: [
        {
          title: "Departments",
          url: "/departments",
          ability: { action: "view", subject: "department" },
        },
        {
          title: "Designations",
          url: "/designations",
          ability: { action: "view", subject: "designation" },
        },
        {
          title: "Shifts",
          url: "/shifts",
          ability: { action: "view", subject: "shift" },
        },
        {
          title: "Work Locations",
          url: "/work-locations",
          ability: { action: "view", subject: "work_location" },
        },
      ],
    },
    {
      title: "Admin",
      url: "/users",
      icon: <ShieldAlertIcon />,
      items: [
        {
          title: "Users",
          url: "/users",
          ability: { action: "view", subject: "user" },
        },
        {
          title: "Roles & Permissions",
          url: "/roles",
          ability: { action: "view", subject: "role" },
        },
      ],
    },
  ],
}
