import { LogOutIcon } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { Link, NavLink, Navigate, Outlet, useNavigate } from "react-router"

import { ThemeToggle } from "@/components/common/theme-toggle"
import { When } from "@/components/common"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { isHrShellUser } from "@/lib/auth/post-login-path"
import { cn } from "@/lib/utils"
import { useGetMeQuery, useLogoutMutation } from "@/store/apis/auth.api"
import { logout } from "@/store/slices/auth.slice"
import type { RootState } from "@/store/store"

const NAV_LINKS = [
  { to: "/me", label: "Today", end: true },
  { to: "/me/attendance", label: "Attendance", end: false },
  { to: "/me/leave", label: "Leave", end: false },
  { to: "/me/requests", label: "Requests", end: false },
] as const

export const EmployeeLayout = () => {
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)
  const user = useSelector((state: RootState) => state.auth.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [logoutRequest, { isLoading: isLoggingOut }] = useLogoutMutation()

  useGetMeQuery(undefined, { skip: !isLoggedIn })

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  const canOpenAdmin = user != null && isHrShellUser(user)

  const displayName = user?.fullName ?? "Employee"
  const displayEmail = user?.email ?? ""
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = async () => {
    try {
      await logoutRequest().unwrap()
    } finally {
      dispatch(logout())
      navigate("/login", { replace: true })
    }
  }

  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="border-border sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/me"
            className="text-foreground shrink-0 text-lg font-semibold tracking-tight"
          >
            cflowHR
          </Link>
          <nav
            className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
            aria-label="Employee portal"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "text-muted-foreground hover:text-foreground rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                    isActive && "bg-muted text-foreground"
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  aria-label="Open account menu"
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="text-xs">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{displayName}</span>
                    <span className="text-muted-foreground text-xs">
                      {displayEmail}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <When condition={canOpenAdmin}>
                  <DropdownMenuItem asChild>
                    <Link to="/">Admin</Link>
                  </DropdownMenuItem>
                </When>
                <DropdownMenuItem
                  onSelect={() => void handleLogout()}
                  disabled={isLoggingOut}
                >
                  <LogOutIcon className="size-4" aria-hidden />
                  {isLoggingOut ? "Signing out…" : "Log out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
