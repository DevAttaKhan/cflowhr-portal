"use client"

import { NavLink, useLocation } from "react-router"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import type {
  SidebarNavMainItem,
  SidebarNavSubItem,
} from "@/data/sidebar-nav-items"
import { ChevronRightIcon } from "lucide-react"

const useIsPrefixActive = (url: string): boolean => {
  const { pathname } = useLocation()
  if (url === "/") {
    return pathname === "/"
  }
  return pathname === url || pathname.startsWith(`${url}/`)
}

const useIsExactActive = (url: string): boolean => {
  const { pathname } = useLocation()
  return pathname === url
}

export const NavMain = ({ items }: { items: SidebarNavMainItem[] }) => {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Menu</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <NavMainRow item={item} key={item.title} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

const NavMainRow = ({ item }: { item: SidebarNavMainItem }) => {
  const parentActive = useIsPrefixActive(item.url)
  const hasSub = Boolean(item.items?.length)

  if (!hasSub) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={parentActive} tooltip={item.title}>
          <NavLink to={item.url} end={item.url === "/"}>
            {item.icon}
            <span>{item.title}</span>
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    )
  }

  return (
    <Collapsible asChild defaultOpen={item.isActive ?? parentActive}>
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={parentActive} tooltip={item.title}>
          <NavLink to={item.url} end={false}>
            {item.icon}
            <span>{item.title}</span>
          </NavLink>
        </SidebarMenuButton>
        <CollapsibleTrigger asChild>
          <SidebarMenuAction
            className="data-[state=open]:rotate-90"
            aria-label={`Toggle ${item.title} submenu`}
            type="button"
          >
            <ChevronRightIcon />
            <span className="sr-only">Toggle</span>
          </SidebarMenuAction>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.items?.map((subItem) => (
              <NavMainSubRow key={subItem.title} subItem={subItem} />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

const NavMainSubRow = ({ subItem }: { subItem: SidebarNavSubItem }) => {
  const exactActive = useIsExactActive(subItem.url)

  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton asChild isActive={exactActive}>
        <NavLink to={subItem.url}>
          <span>{subItem.title}</span>
        </NavLink>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  )
}
