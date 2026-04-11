/** Body for PATCH /api/tenants/:id (super-admin). */
export type UpdateTenantPayload = {
  name?: string
  slug?: string
  status?: string
  maxEmployees?: number
  owner?: {
    fullName?: string
    email?: string
    /** Omit when not changing password. */
    password?: string
    isActive?: boolean
  }
}

/** Body for POST /api/tenants (super-admin). */
export type CreateTenantPayload = {
  name: string
  slug: string
  status: string
  maxEmployees: number
  owner: {
    fullName: string
    email: string
    password: string
    isActive: boolean
  }
}

export type TenantOwnerSummary = {
  id: number
  email: string
  fullName: string
  isActive: boolean
  tenantId: number
  roleId: number
  createdAt: string
}

export type TenantListItem = {
  id: number
  name: string
  slug: string
  status: string
  ownerId: number | null
  plan: string
  trialEndsAt: string | null
  subscriptionId: string | null
  maxEmployees: number
  createdAt: string
  updatedAt: string
  owner: TenantOwnerSummary | null
}
