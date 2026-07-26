import { createBrowserRouter } from "react-router"

import { RequireAbility } from "@/components/common"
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
  ForbiddenPage,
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
      { path: "forbidden", element: <ForbiddenPage /> },

      // Employees
      {
        path: "employees",
        element: (
          <RequireAbility action="view" subject="employee">
            <EmployeesListPage />
          </RequireAbility>
        ),
      },
      {
        path: "employees/new",
        element: (
          <RequireAbility action="create" subject="employee">
            <CreateEmployeePage />
          </RequireAbility>
        ),
      },
      {
        path: "employees/:id",
        element: (
          <RequireAbility action="view" subject="employee">
            <EmployeeDetailPage />
          </RequireAbility>
        ),
      },
      {
        path: "employees/:id/edit",
        element: (
          <RequireAbility action="update" subject="employee">
            <EditEmployeePage />
          </RequireAbility>
        ),
      },

      // Attendance (authenticated-only until domain PermissionCodes exist)
      { path: "attendance", element: <AttendanceLogPage /> },
      { path: "attendance/requests", element: <AttendanceRequestsPage /> },
      { path: "attendance/violations", element: <GeoViolationsPage /> },

      // Leave
      {
        path: "leave/requests",
        element: (
          <RequireAbility action="view" subject="leave_request">
            <LeaveRequestsPage />
          </RequireAbility>
        ),
      },
      {
        path: "leave/allocations",
        element: (
          <RequireAbility action="view" subject="leave_allocation">
            <LeaveAllocationsPage />
          </RequireAbility>
        ),
      },
      {
        path: "leave/types",
        element: (
          <RequireAbility action="view" subject="leave_type">
            <LeaveTypesPage />
          </RequireAbility>
        ),
      },

      // Organization
      {
        path: "departments",
        element: (
          <RequireAbility action="view" subject="department">
            <DepartmentsPage />
          </RequireAbility>
        ),
      },
      {
        path: "designations",
        element: (
          <RequireAbility action="view" subject="designation">
            <DesignationsPage />
          </RequireAbility>
        ),
      },
      {
        path: "shifts",
        element: (
          <RequireAbility action="view" subject="shift">
            <ShiftsPage />
          </RequireAbility>
        ),
      },
      {
        path: "work-locations",
        element: (
          <RequireAbility action="view" subject="work_location">
            <WorkLocationsPage />
          </RequireAbility>
        ),
      },
      {
        path: "work-locations/new",
        element: (
          <RequireAbility action="create" subject="work_location">
            <WorkLocationUpsertPage />
          </RequireAbility>
        ),
      },
      {
        path: "work-locations/:id",
        element: (
          <RequireAbility action="view" subject="work_location">
            <WorkLocationUpsertPage />
          </RequireAbility>
        ),
      },

      // Admin
      {
        path: "users",
        element: (
          <RequireAbility action="view" subject="user">
            <UsersPage />
          </RequireAbility>
        ),
      },
      {
        path: "roles",
        element: (
          <RequireAbility action="view" subject="role">
            <RolesPage />
          </RequireAbility>
        ),
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
])
