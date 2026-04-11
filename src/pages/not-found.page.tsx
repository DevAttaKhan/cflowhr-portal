import { Link } from "react-router"

import { Button } from "@/components/ui/button"

export const NotFoundPage = () => {
  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6">
      <div className="flex max-w-md flex-col items-center text-center">
        <p className="text-muted-foreground text-sm font-medium">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          That route does not exist in the admin console. Check the sidebar or
          return to the dashboard.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button asChild>
          <Link to="/">Go to dashboard</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/login">Sign in</Link>
        </Button>
      </div>
    </div>
  )
}
