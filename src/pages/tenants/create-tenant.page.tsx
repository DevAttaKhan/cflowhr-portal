import { Link } from "react-router"

import { CreateTenantForm } from "@/components/features/tenants"
import { Button } from "@/components/ui/button"

export const CreateTenantPage = () => {
  return (
    <div className="flex flex-col gap-8 p-4 pb-10 md:p-6 md:pb-12">
      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Create tenant
          </h1>
          <p className="text-muted-foreground mt-2 max-w-lg text-pretty text-sm leading-relaxed">
            Provision a new organization with a unique slug, limits, and the
            first tenant admin who can sign in right away.
          </p>
        </div>
        <Button type="button" variant="outline" className="shrink-0" asChild>
          <Link to="/tenants">Back to list</Link>
        </Button>
      </div>
      <CreateTenantForm />
    </div>
  )
}
