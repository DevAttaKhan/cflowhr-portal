import { createBrowserRouter } from "react-router"

import { AuthLayout, MainLayout } from "./components/layouts"
import {
  // Auth
  LoginPage,
  ForgotPasswordPage,
  // Dashboard
  DashboardPage,
  // Employees
  EmployeesListPage,
  CreateEmployeePage,
  EmployeeDetailPage,
  EditEmployeePage,
  // Attendance
  AttendanceLogPage,
  AttendanceRequestsPage,
  GeoViolationsPage,
  // Leave
  LeaveRequestsPage,
  LeaveAllocationsPage,
  LeaveTypesPage,
  // Organization
  DepartmentsPage,
  DesignationsPage,
  ShiftsPage,
  WorkLocationsPage,
  WorkLocationUpsertPage,
  // Admin
  UsersPage,
  RolesPage,
  // Misc
  NotFoundPage,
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

      // Employees
      { path: "employees", element: <EmployeesListPage /> },
      { path: "employees/new", element: <CreateEmployeePage /> },
      { path: "employees/:id", element: <EmployeeDetailPage /> },
      { path: "employees/:id/edit", element: <EditEmployeePage /> },

      // Attendance
      { path: "attendance", element: <AttendanceLogPage /> },
      { path: "attendance/requests", element: <AttendanceRequestsPage /> },
      { path: "attendance/violations", element: <GeoViolationsPage /> },

      // Leave
      { path: "leave/requests", element: <LeaveRequestsPage /> },
      { path: "leave/allocations", element: <LeaveAllocationsPage /> },
      { path: "leave/types", element: <LeaveTypesPage /> },

      // Organization
      { path: "departments", element: <DepartmentsPage /> },
      { path: "designations", element: <DesignationsPage /> },
      { path: "shifts", element: <ShiftsPage /> },
      { path: "work-locations", element: <WorkLocationsPage /> },
      { path: "work-locations/new", element: <WorkLocationUpsertPage /> },
      { path: "work-locations/:id", element: <WorkLocationUpsertPage /> },

      // Admin
      { path: "users", element: <UsersPage /> },
      { path: "roles", element: <RolesPage /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
])
