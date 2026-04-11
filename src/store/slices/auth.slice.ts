import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"

import type { User } from "@/types/auth.interface"

interface AuthState {
  user?: User
  isLoggedIn: boolean
}

const initialState: AuthState = {
  user: undefined,
  isLoggedIn: false,
}

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state: AuthState, action: PayloadAction<User>) => {
      state.user = action.payload
      state.isLoggedIn = true
    },
    logout: (state: AuthState) => {
      state.user = undefined
      state.isLoggedIn = false
    },
  },
})

export const { setUser, logout } = authSlice.actions

export default authSlice.reducer
