import { Can as CaslCan } from "@casl/react"

import type { AppAbility } from "@/lib/casl/ability"

/** Typed re-export of CASL `Can` bound to `AppAbility`. */
export const Can = CaslCan as typeof CaslCan<AppAbility>
