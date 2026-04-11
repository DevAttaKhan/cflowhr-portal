import { zodResolver } from "@hookform/resolvers/zod"
import {
  Building2,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  Users,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { extractErrorMessage } from "@/lib/error"
import { cn } from "@/lib/utils"
import {
  useGetTenantQuery,
  useUpdateTenantMutation,
} from "@/store/apis/tenant.api"
import type {
  TenantListItem,
  UpdateTenantPayload,
} from "@/types/tenant.interface"

import {
  editTenantFormSchema,
  type EditTenantFormData,
} from "./edit-tenant-form.schema"

type StatusOption = { id: EditTenantFormData["status"]; label: string }

const STATUS_OPTIONS: StatusOption[] = [
  { id: "ACTIVE", label: "Active" },
  { id: "SUSPENDED", label: "Suspended" },
  { id: "TRIAL", label: "Trial" },
  { id: "CANCELLED", label: "Cancelled" },
]

const inputClass = "h-auto min-h-10 bg-background py-2.5 md:min-h-11 md:py-3"

const toUpdatePayload = (data: EditTenantFormData): UpdateTenantPayload => {
  const owner: NonNullable<UpdateTenantPayload["owner"]> = {
    fullName: data.ownerFullName.trim(),
    email: data.ownerEmail.trim(),
    isActive: data.ownerIsActive,
  }
  if (data.ownerPassword.trim().length > 0) {
    owner.password = data.ownerPassword
  }
  return {
    name: data.name,
    slug: data.slug,
    status: data.status,
    maxEmployees: data.maxEmployees,
    owner,
  }
}

const defaultsFromTenant = (tenant: TenantListItem): EditTenantFormData => ({
  name: tenant.name,
  slug: tenant.slug,
  status: tenant.status as EditTenantFormData["status"],
  maxEmployees: tenant.maxEmployees,
  ownerFullName: tenant.owner?.fullName ?? "",
  ownerEmail: tenant.owner?.email ?? "",
  ownerPassword: "",
  ownerIsActive: tenant.owner?.isActive ?? true,
})

type EditTenantFormProps = {
  tenantId: number
  className?: string
}

export const EditTenantForm = ({
  tenantId,
  className,
}: EditTenantFormProps) => {
  const navigate = useNavigate()
  const { data: tenant, isLoading, isError } = useGetTenantQuery(tenantId)
  const [updateTenant, { isLoading: isSaving }] = useUpdateTenantMutation()
  const [showOwnerPassword, setShowOwnerPassword] = useState(false)

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<EditTenantFormData>({
    resolver: zodResolver(editTenantFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      status: "ACTIVE",
      maxEmployees: 1,
      ownerFullName: "",
      ownerEmail: "",
      ownerPassword: "",
      ownerIsActive: true,
    },
  })

  const statusValue = useWatch({
    control,
    name: "status",
    defaultValue: "ACTIVE",
  })
  const ownerIsActive = useWatch({
    control,
    name: "ownerIsActive",
    defaultValue: true,
  })

  useEffect(() => {
    if (!tenant?.owner) {
      return
    }
    reset(defaultsFromTenant(tenant))
  }, [tenant, reset])

  const handleToggleOwnerPassword = () => {
    setShowOwnerPassword((v) => !v)
  }

  const handleOwnerActiveChange = (checked: boolean) => {
    setValue("ownerIsActive", checked, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const onSubmit = handleSubmit(async (data) => {
    try {
      await updateTenant({
        id: tenantId,
        body: toUpdatePayload(data),
      }).unwrap()
      toast.success("Tenant updated")
      navigate(`/tenants/${tenantId}`, { replace: true })
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Could not update tenant")
    }
  })

  if (isLoading) {
    return (
      <div className={cn("mx-auto max-w-6xl space-y-4", className)}>
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    )
  }

  if (isError || !tenant) {
    return (
      <p className="text-sm text-muted-foreground">
        Tenant not found.{" "}
        <Link
          to="/tenants"
          className="text-primary underline-offset-4 hover:underline"
        >
          Back to list
        </Link>
      </p>
    )
  }

  if (!tenant.owner) {
    return (
      <p className="text-sm text-muted-foreground">
        This tenant has no primary admin.{" "}
        <Link
          to={`/tenants/${tenantId}`}
          className="text-primary underline-offset-4 hover:underline"
        >
          Back to tenant
        </Link>
      </p>
    )
  }

  return (
    <form
      className={cn(
        "mx-auto flex max-w-6xl flex-col gap-6 lg:gap-8",
        className
      )}
      onSubmit={onSubmit}
      noValidate
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-6">
        <Card className="h-full min-w-0 flex-1 shadow-md ring-1 ring-border/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Building2 className="size-5" aria-hidden />
              </span>
              Organization
            </CardTitle>
            <CardDescription>
              Name, URL slug, lifecycle status, and how many employees this
              tenant can have.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="gap-5">
              <Field>
                <FieldLabel htmlFor="edit-tenant-name">
                  Organization name
                </FieldLabel>
                <Input
                  id="edit-tenant-name"
                  className={cn(
                    inputClass,
                    errors.name && "border-destructive"
                  )}
                  aria-invalid={!!errors.name}
                  {...register("name")}
                />
                {errors.name ? (
                  <FieldError errors={[{ message: errors.name.message }]} />
                ) : null}
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-tenant-slug">Slug</FieldLabel>
                <FieldDescription>
                  Lowercase letters, numbers, and hyphens only. Must be unique
                  across the platform.
                </FieldDescription>
                <Input
                  id="edit-tenant-slug"
                  className={cn(
                    inputClass,
                    errors.slug && "border-destructive"
                  )}
                  autoComplete="off"
                  aria-invalid={!!errors.slug}
                  {...register("slug")}
                />
                {errors.slug ? (
                  <FieldError errors={[{ message: errors.slug.message }]} />
                ) : null}
              </Field>
              <div className="grid gap-5 sm:grid-cols-2 sm:items-start">
                <SelectDropdown<StatusOption>
                  label="Status"
                  options={STATUS_OPTIONS}
                  value={statusValue}
                  displayKey="label"
                  valueKey="id"
                  placeholder="Select status"
                  error={errors.status?.message}
                  triggerClassName={inputClass}
                  onChange={(opt) => {
                    setValue("status", opt.id, { shouldValidate: true })
                  }}
                />
                <Field>
                  <FieldLabel htmlFor="edit-tenant-max-employees">
                    Max employees
                  </FieldLabel>
                  <Input
                    id="edit-tenant-max-employees"
                    type="number"
                    min={1}
                    className={cn(
                      inputClass,
                      errors.maxEmployees && "border-destructive"
                    )}
                    aria-invalid={!!errors.maxEmployees}
                    {...register("maxEmployees", { valueAsNumber: true })}
                  />
                  {errors.maxEmployees ? (
                    <FieldError
                      errors={[{ message: errors.maxEmployees.message }]}
                    />
                  ) : null}
                </Field>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card className="h-full min-w-0 flex-1 shadow-md ring-1 ring-border/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="size-5" aria-hidden />
              </span>
              Primary admin
            </CardTitle>
            <CardDescription>
              Tenant owner account — leave password blank to keep the current
              one.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="gap-5">
              <Field>
                <FieldLabel htmlFor="edit-owner-full-name">
                  Full name
                </FieldLabel>
                <Input
                  id="edit-owner-full-name"
                  className={cn(
                    inputClass,
                    errors.ownerFullName && "border-destructive"
                  )}
                  aria-invalid={!!errors.ownerFullName}
                  {...register("ownerFullName")}
                />
                {errors.ownerFullName ? (
                  <FieldError
                    errors={[{ message: errors.ownerFullName.message }]}
                  />
                ) : null}
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-owner-email">Work email</FieldLabel>
                <Input
                  id="edit-owner-email"
                  type="email"
                  autoComplete="email"
                  className={cn(
                    inputClass,
                    errors.ownerEmail && "border-destructive"
                  )}
                  aria-invalid={!!errors.ownerEmail}
                  {...register("ownerEmail")}
                />
                {errors.ownerEmail ? (
                  <FieldError
                    errors={[{ message: errors.ownerEmail.message }]}
                  />
                ) : null}
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-owner-password">Password</FieldLabel>
                <FieldDescription>
                  At least 8 characters if changing. Leave blank to keep
                  current.
                </FieldDescription>
                <div className="relative">
                  <Input
                    id="edit-owner-password"
                    type={showOwnerPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className={cn(
                      inputClass,
                      "pr-10",
                      errors.ownerPassword && "border-destructive"
                    )}
                    aria-invalid={!!errors.ownerPassword}
                    {...register("ownerPassword")}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-1/2 right-1 size-8 -translate-y-1/2 text-muted-foreground"
                    onClick={handleToggleOwnerPassword}
                    aria-label={
                      showOwnerPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showOwnerPassword ? (
                      <EyeOffIcon className="size-4" aria-hidden />
                    ) : (
                      <EyeIcon className="size-4" aria-hidden />
                    )}
                  </Button>
                </div>
                {errors.ownerPassword ? (
                  <FieldError
                    errors={[{ message: errors.ownerPassword.message }]}
                  />
                ) : null}
              </Field>

              <div
                className={cn(
                  "flex gap-3 rounded-lg border border-dashed bg-muted/25 p-4",
                  errors.ownerIsActive && "border-destructive/60"
                )}
              >
                <Checkbox
                  id="edit-owner-is-active"
                  checked={ownerIsActive}
                  onCheckedChange={(v) => {
                    handleOwnerActiveChange(v === true)
                  }}
                  aria-invalid={!!errors.ownerIsActive}
                  className="mt-0.5"
                />
                <div className="grid min-w-0 gap-1.5">
                  <FieldLabel
                    htmlFor="edit-owner-is-active"
                    className="cursor-pointer text-sm leading-snug font-medium"
                  >
                    Account active
                  </FieldLabel>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Inactive accounts cannot sign in until an admin turns this
                    back on.
                  </p>
                </div>
              </div>
              {errors.ownerIsActive ? (
                <FieldError
                  errors={[{ message: errors.ownerIsActive.message }]}
                />
              ) : null}
            </FieldGroup>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col-reverse gap-2 rounded-xl border border-border/60 bg-card px-6 py-4 shadow-sm ring-1 ring-border/40 sm:flex-row sm:justify-end sm:gap-3">
        <Button type="button" variant="outline" asChild>
          <Link to={`/tenants/${tenantId}`}>Cancel</Link>
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="inline-flex min-w-[140px] items-center justify-center gap-2"
        >
          {isSaving ? (
            <>
              <Loader2Icon className="size-4 animate-spin" aria-hidden />
              Saving…
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  )
}
