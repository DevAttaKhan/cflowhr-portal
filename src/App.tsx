import { Provider } from "react-redux"
import { RouterProvider } from "react-router"
import { PersistGate } from "redux-persist/integration/react"

import { router } from "./routes"
import { persistor, store } from "./store/store"
import { AppAbilityProvider } from "./providers/ability-provider"
import { ThemeProvider } from "./providers/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

const App = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider defaultTheme="system">
          <AppAbilityProvider>
            <TooltipProvider>
              <RouterProvider router={router} />
              <Toaster richColors closeButton position="top-center" />
            </TooltipProvider>
          </AppAbilityProvider>
        </ThemeProvider>
      </PersistGate>
    </Provider>
  )
}

export default App
