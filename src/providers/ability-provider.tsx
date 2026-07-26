import { useMemo, type ReactNode } from "react"
import { AbilityProvider as CaslAbilityProvider } from "@casl/react"
import { useSelector } from "react-redux"

import { defineAbilityFor } from "@/lib/casl/ability"
import type { RootState } from "@/store/store"

type AppAbilityProviderProps = {
  children: ReactNode
}

export const AppAbilityProvider = ({ children }: AppAbilityProviderProps) => {
  const user = useSelector((state: RootState) => state.auth.user)
  const ability = useMemo(() => defineAbilityFor(user), [user])

  return <CaslAbilityProvider value={ability}>{children}</CaslAbilityProvider>
}
