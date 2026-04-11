import { format, parseISO } from "date-fns"
import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { toast } from "sonner"

import { WarningModal } from "@/components/common"
import { tenantStatusBadgeClassName } from "@/components/features/tenants/table-columns"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { extractErrorMessage } from "@/lib/error"
import { getInitials } from "@/lib/get-initials"
import { cn } from "@/lib/utils"
import {
  useDeleteTenantMutation,
  useGetTenantQuery,
} from "@/store/apis/tenant.api"

const formatIso = (iso: string | null | undefined): string => {
  if (!iso) {
    return "—"
  }
  try {
    return format(parseISO(iso), "MMM d, yyyy")
  } catch {
    return "—"
  }
}

export const TenantDetailPage = () => {
  const { id: idParam } = useParams()
  const navigate = useNavigate()
  const id = Number(idParam)
  const skip = !Number.isFinite(id) || id < 1

  const { data: tenant, isLoading, isError } = useGetTenantQuery(id, { skip })
  const [deleteTenant, { isLoading: isDeleting }] = useDeleteTenantMutation()
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  const handleConfirmDelete = async () => {
    if (!tenant) {
      return
    }
    try {
      await deleteTenant(tenant.id).unwrap()
      toast.success("Tenant deleted")
      setDeleteModalOpen(false)
      navigate("/tenants", { replace: true })
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Could not delete tenant")
    }
  }

  if (skip || isError) {
    return (
      <div className="p-4 md:p-6">
        <p className="text-sm text-muted-foreground">
          Invalid or missing tenant.{" "}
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

  if (isLoading || !tenant) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4 md:p-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    )
  }

  const owner = tenant.owner
  const ownerLabel = owner ? owner.fullName?.trim() || owner.email : null

  return (
    <>
      <div className="flex flex-col gap-8 p-4 pb-10 md:p-6 md:pb-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {tenant.name}
            </h1>
            <p className="mt-1 font-mono text-sm text-muted-foreground">
              {tenant.slug}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" asChild>
              <Link to="/tenants">All tenants</Link>
            </Button>
            <Button type="button" variant="outline" asChild>
              <Link to={`/tenants/${tenant.id}/edit`}>Edit</Link>
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={() => {
                setDeleteModalOpen(true)
              }}
            >
              Delete
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-6">
          <Card className="h-full min-w-0 flex-1 shadow-md ring-1 ring-border/40">
            <CardHeader>
              <CardTitle>Overview</CardTitle>
              <CardDescription>
                Identifiers and limits for this organization.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-muted-foreground">Status</p>
                <span
                  className={cn(
                    "mt-1 inline-flex rounded-md border px-2 py-0.5 text-xs font-semibold tracking-wide uppercase",
                    tenantStatusBadgeClassName(tenant.status)
                  )}
                >
                  {tenant.status}
                </span>
              </div>
              <div>
                <p className="text-muted-foreground">Plan</p>
                <p className="mt-1 font-medium">{tenant.plan}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Max employees</p>
                <p className="mt-1 font-medium tabular-nums">
                  {tenant.maxEmployees}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="mt-1 font-medium">
                  {formatIso(tenant.createdAt)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="h-full min-w-0 flex-1 shadow-md ring-1 ring-border/40">
            <CardHeader>
              <CardTitle>Primary admin</CardTitle>
              <CardDescription>
                First user provisioned for this tenant.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!owner ? (
                <p className="text-sm text-muted-foreground">
                  No owner on file.
                </p>
              ) : (
                <div className="flex items-start gap-3">
                  <Avatar className="size-11 shrink-0">
                    <AvatarFallback className="text-sm font-semibold">
                      {getInitials(ownerLabel ?? owner.email)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-medium">{owner.fullName}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {owner.email}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {owner.isActive ? "Active" : "Inactive"}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <WarningModal
          open={deleteModalOpen}
          onOpenChange={setDeleteModalOpen}
          title={`Delete “${tenant.name}”?`}
          description={
            <>
              This permanently removes the tenant and{" "}
              <strong>all related data</strong>. This cannot be undone.
            </>
          }
          confirmLabel="Delete tenant"
          cancelLabel="Cancel"
          confirmVariant="destructive"
          tone="danger"
          isConfirming={isDeleting}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </>
  )
}
