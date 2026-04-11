export interface Designation {
  id: number
  tenantId: number
  title: string
  _count?: { employees: number }
}

export interface CreateDesignationPayload {
  title: string
}

export interface UpdateDesignationPayload {
  title?: string
}
