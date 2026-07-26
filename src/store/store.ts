import { combineReducers, configureStore } from "@reduxjs/toolkit"
import {
  persistStore,
  persistReducer,
  createMigrate,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist"
import storage from "redux-persist/es/storage"
import type { MigrationManifest, PersistedState } from "redux-persist/es/types"

import { apiSlice } from "./api.ts"
import "./apis/auth.api"
import "./apis/department.api"
import "./apis/designation.api"
import "./apis/shift.api"
import "./apis/employee.api"
import "./apis/work-location.api"
import "./apis/user.api"
import "./apis/role.api"
import "./apis/permission.api"
import "./apis/leave-type.api"
import "./apis/leave-allocation.api"
import "./apis/leave-request.api"
import "./apis/me-attendance.api"
import "./apis/attendance.api"
import "./apis/attendance-request.api"
import "./apis/geo-violation.api"

import authSlice from "./slices/auth.slice"
import uiSlice from "./slices/ui.slice"

const migrations: MigrationManifest = {
  1: (state: PersistedState): PersistedState => {
    if (!state || typeof state !== "object") {
      return state
    }
    const root = state as PersistedState & {
      auth?: { user?: { email?: string }; isLoggedIn?: boolean }
    }
    const auth = root.auth
    if (!auth) {
      return state
    }
    return {
      ...root,
      auth: {
        ...auth,
        isLoggedIn:
          auth.isLoggedIn === undefined
            ? Boolean(auth.user?.email)
            : auth.isLoggedIn,
      },
    } as PersistedState
  },
  /**
   * The session user lost tenantId/type/role and gained roles + permissions.
   * A persisted user from the old shape would leave the app "logged in" with
   * unreadable data, so drop it and force a fresh sign-in.
   */
  2: (state: PersistedState): PersistedState => {
    if (!state || typeof state !== "object") {
      return state
    }
    return {
      ...state,
      auth: { user: undefined, isLoggedIn: false },
    } as PersistedState
  },
}

const persistConfig = {
  key: "root",
  version: 2,
  migrate: createMigrate(migrations, { debug: false }),
  storage,
  whitelist: ["auth", "ui"],
}

const rootReducer = combineReducers({
  auth: authSlice,
  ui: uiSlice,
  [apiSlice.reducerPath]: apiSlice.reducer,
})

const persistedRootReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedRootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(apiSlice.middleware),
  devTools: true,
})

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
