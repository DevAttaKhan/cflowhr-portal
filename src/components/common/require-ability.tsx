import type { ReactNode } from "react"
import { useAbility } from "@casl/react"
import { Navigate } from "react-router"

import type { AppAbility } from "@/lib/casl/ability"
import type { Actions, Subjects } from "@/lib/casl/subjects"

type RequireAbilityProps = {
  action: Actions
  subject: Exclude<Subjects, "all">
  children: ReactNode
}

/**
 * Route-level gate. Unauthorized users are sent to `/forbidden`.
 */
export const RequireAbility = ({
  action,
  subject,
  children,
}: RequireAbilityProps) => {
  const ability = useAbility<AppAbility>()

  if (!ability.can(action, subject)) {
    return <Navigate to="/forbidden" replace />
  }

  return children
}
