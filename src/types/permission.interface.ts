export interface Permission {
  id: number
  code: string
  resource: string
  action: string
  description: string | null
  createdAt: string
}
