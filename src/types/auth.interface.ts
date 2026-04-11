export interface User {
  id: number
  email: string
  type?: string
}

export interface LoginRequest {
  email: string
  password: string
}

/** Body returned by POST /auth/super-admin/login (tokens are httpOnly cookies). */
export interface SuperAdminLoginResponse {
  id: number
  email: string
  type: string
}
