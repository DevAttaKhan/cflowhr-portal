import { Link, useParams } from "react-router"

import { EditTenantForm } from "@/components/features/tenants"
import { Button } from "@/components/ui/button"

export const EditTenantPage = () => {
  const { id: idParam } = useParams()
  const id = Number(idParam)
  const valid = Number.isFinite(id) && id >= 1

  if (!valid) {
    return (
      <div className="p-4 md:p-6">
        <p className="text-sm text-muted-foreground">
          Invalid tenant.{" "}
          <Link
            to="/tenants"
            className="text-primary underline-offset-4 hover:underline"
          >
            Back to list
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 p-4 pb-10 md:p-6 md:pb-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Edit tenant</h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-pretty text-muted-foreground">
            Update organization settings and, when a primary admin exists, their
            profile and password.
          </p>
        </div>
        <Button type="button" variant="outline" className="shrink-0" asChild>
          <Link to={`/tenants/${id}`}>View tenant</Link>
        </Button>
      </div>
      <EditTenantForm tenantId={id} />
    </div>
  )
}
