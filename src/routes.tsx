import { createBrowserRouter } from "react-router"

import { AuthLayout, MainLayout } from "./components/layouts"
import {
  CreateTenantPage,
  DashboardPage,
  EditTenantPage,
  ForgotPasswordPage,
  LoginPage,
  NotFoundPage,
  PlansLimitsPage,
  SubscriptionsPage,
  TenantDetailPage,
  TenantsListPage,
} from "./pages"

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <AuthLayout />,
    children: [{ index: true, element: <LoginPage /> }],
  },
  {
    path: "/forgot-password",
    element: <AuthLayout />,
    children: [{ index: true, element: <ForgotPasswordPage /> }],
  },
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "tenants", element: <TenantsListPage /> },
      { path: "tenants/new", element: <CreateTenantPage /> },
      { path: "tenants/:id", element: <TenantDetailPage /> },
      { path: "tenants/:id/edit", element: <EditTenantPage /> },
      { path: "subscriptions", element: <SubscriptionsPage /> },
      { path: "plans-limits", element: <PlansLimitsPage /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
])
