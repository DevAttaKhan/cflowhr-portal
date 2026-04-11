import { Link } from "react-router"

import { Button } from "@/components/ui/button"

export const ForgotPasswordPage = () => {
  return (
    <div className="bg-background w-full max-w-md rounded-xl border p-6 shadow-sm">
      <h1 className="text-xl font-semibold tracking-tight">Forgot password</h1>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
        Super admin recovery is not wired yet. Contact platform engineering or use
        your existing credential rotation process.
      </p>
      <Button className="mt-6 w-full" variant="secondary" asChild>
        <Link to="/login">Back to sign in</Link>
      </Button>
    </div>
  )
}
