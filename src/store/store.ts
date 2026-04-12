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
import "./apis/tenant.api"
import "./apis/department.api"
import "./apis/designation.api"
import "./apis/shift.api"
import "./apis/employee.api"
import "./apis/work-location.api"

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
}

const persistConfig = {
  key: "root",
  version: 1,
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
