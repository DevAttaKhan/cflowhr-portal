import { useMemo } from "react"
import { useAbility } from "@casl/react"

import type { AppAbility } from "@/lib/casl/ability"
import type {
  SidebarNavMainItem,
  SidebarNavSubItem,
} from "@/data/sidebar-nav-items"

const canAccess = (
  ability: AppAbility,
  requirement: SidebarNavSubItem["ability"]
): boolean => {
  if (!requirement) {
    return true
  }
  return ability.can(requirement.action, requirement.subject)
}

/**
 * Filters sidebar items by the current CASL ability. Parents without any
 * visible children are dropped; parent URL becomes the first visible child.
 */
export const useFilteredSidebarNav = (
  items: SidebarNavMainItem[]
): SidebarNavMainItem[] => {
  const ability = useAbility<AppAbility>()

  return useMemo(() => {
    return items
      .map((item) => {
        if (!canAccess(ability, item.ability)) {
          return null
        }

        if (!item.items?.length) {
          return item
        }

        const visibleChildren = item.items.filter((sub) =>
          canAccess(ability, sub.ability)
        )
        if (visibleChildren.length === 0) {
          return null
        }

        return {
          ...item,
          url: visibleChildren[0]?.url ?? item.url,
          items: visibleChildren,
        }
      })
      .filter((item): item is SidebarNavMainItem => item !== null)
  }, [ability, ability.rules, items])
}
