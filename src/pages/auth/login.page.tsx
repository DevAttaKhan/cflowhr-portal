import { GalleryVerticalEnd } from "lucide-react"
import { Link } from "react-router"

import { LoginForm, LoginHeroPanel } from "@/components/features/auth"

export const LoginPage = () => {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link
            to="/login"
            className="text-foreground flex items-center gap-2 font-medium"
            aria-label="HRMS Admin home"
          >
            <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GalleryVerticalEnd className="size-4" aria-hidden />
            </div>
            HRMS
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>
      <LoginHeroPanel />
    </div>
  )
}
