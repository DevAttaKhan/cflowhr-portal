import { Link } from "react-router"

import { Button } from "@/components/ui/button"

export const ForbiddenPage = () => {
  return (
    <div className="bg-background flex min-h-[60vh] flex-col items-center justify-center gap-6 p-6">
      <div className="flex max-w-md flex-col items-center text-center">
        <p className="text-muted-foreground text-sm font-medium">403</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Access denied
        </h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          You do not have permission to view this page. Ask an administrator if
          you believe this is a mistake.
        </p>
      </div>
      <Button asChild>
        <Link to="/">Go to dashboard</Link>
      </Button>
    </div>
  )
}
