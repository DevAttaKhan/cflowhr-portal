// ── REST shapes (API layer only — form schema lives in DepartmentForm.schema.ts) ──

export interface Department {
  id: number
  tenantId: number
  name: string
  code: string | null
  description: string | null
  isActive: boolean
  _count?: { employees: number }
}

export interface CreateDepartmentPayload {
  name: string
  code?: string | null
  description?: string | null
  isActive?: boolean
}

export interface UpdateDepartmentPayload {
  name?: string
  code?: string | null
  description?: string | null
  isActive?: boolean
}
