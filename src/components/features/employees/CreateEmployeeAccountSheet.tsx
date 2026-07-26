import { zodResolver } from "@hookform/resolvers/zod"
import { useAbility } from "@casl/react"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { RoleMultiSelect } from "@/components/features/admin/users"
import {
  userCreateFormSchema,
  type UserCreateFormValues,
} from "@/components/features/admin/users/UserForm.schema"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { AppAbility } from "@/lib/casl/ability"
import { extractErrorMessage } from "@/lib/error"
import { cn } from "@/lib/utils"
import { useGetRolesQuery } from "@/store/apis/role.api"
import { useCreateUserMutation } from "@/store/apis/user.api"

import type { CreateEmployeeAccountMode } from "./employee-account.types"

type CreateEmployeeAccountSheetProps = {
  mode: CreateEmployeeAccountMode
  onClose: () => void
}

const preferredEmail = (employee: {
  workEmail: string | null
  personalEmail: string | null
}): string => employee.workEmail?.trim() || employee.personalEmail?.trim() || ""

export const CreateEmployeeAccountSheet = ({
  mode,
  onClose,
}: CreateEmployeeAccountSheetProps) => {
  const employee = mode?.type === "create-account" ? mode.employee : null
  const ability = useAbility<AppAbility>()
  const canManagePlatform =
    ability.can("manage", "all") || ability.can("manage", "platform")

  const { data: roles = [] } = useGetRolesQuery(undefined, {
    skip: mode === null,
  })
  const [create, { isLoading: isSaving }] = useCreateUserMutation()

  const assignableRoles = useMemo(
    () =>
      roles.filter(
        (r) =>
          r.status === "ACTIVE" &&
          (canManagePlatform || r.scope !== "PLATFORM")
      ),
    [roles, canManagePlatform]
  )

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserCreateFormValues>({
    resolver: zodResolver(userCreateFormSchema),
    defaultValues: {
      email: "",
      fullName: "",
      phone: "",
      password: "",
      roleIds: [],
    },
  })

  const roleIds = watch("roleIds")

  useEffect(() => {
    if (!employee) {
      return
    }
    reset({
      email: preferredEmail(employee),
      fullName: employee.fullName,
      phone: employee.phone?.trim() ?? "",
      password: "",
      roleIds: [],
    })
  }, [employee, reset])

  const handleRoleIdsChange = (next: number[]) => {
    setValue("roleIds", next, { shouldValidate: true, shouldDirty: true })
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!employee) {
      return
    }
    try {
      await create({
        email: values.email,
        fullName: values.fullName,
        phone: values.phone || null,
        employeeId: employee.id,
        ...(values.password ? { password: values.password } : {}),
        ...(values.roleIds.length ? { roleIds: values.roleIds } : {}),
      }).unwrap()
      toast.success(
        values.password
          ? `Account created for ${employee.fullName}`
          : `Account invited for ${employee.fullName} — set a password to activate`
      )
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to create employee account")
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Create employee account</SheetTitle>
          <SheetDescription>
            Creates a login for{" "}
            <span className="text-foreground font-medium">
              {employee?.fullName}
            </span>{" "}
            and links it to their employee record. Leave password empty to
            invite (INVITED) until a password is set.
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4"
          onSubmit={onSubmit}
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="emp-acct-email">
              Email <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="emp-acct-email"
              type="email"
              autoComplete="off"
              disabled={isSaving}
              aria-invalid={!!errors.email}
              className={cn(errors.email && "border-destructive")}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="emp-acct-name">
              Full name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="emp-acct-name"
              autoComplete="off"
              disabled={isSaving}
              aria-invalid={!!errors.fullName}
              className={cn(errors.fullName && "border-destructive")}
              {...register("fullName")}
            />
            <FieldError errors={[errors.fullName]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="emp-acct-phone">Phone</FieldLabel>
            <Input
              id="emp-acct-phone"
              autoComplete="off"
              disabled={isSaving}
              aria-invalid={!!errors.phone}
              className={cn(errors.phone && "border-destructive")}
              {...register("phone")}
            />
            <FieldError errors={[errors.phone]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="emp-acct-password">Password</FieldLabel>
            <Input
              id="emp-acct-password"
              type="password"
              autoComplete="new-password"
              disabled={isSaving}
              aria-invalid={!!errors.password}
              className={cn(errors.password && "border-destructive")}
              {...register("password")}
            />
            <FieldDescription>
              Optional. Min 8 characters if provided.
            </FieldDescription>
            <FieldError errors={[errors.password]} />
          </Field>

          <RoleMultiSelect
            roles={assignableRoles}
            value={roleIds}
            onChange={handleRoleIdsChange}
            error={errors.roleIds?.message}
            disabled={isSaving}
          />
        </form>

        <SheetFooter className="gap-2 border-t px-4 py-4 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            onClick={() => void onSubmit()}
            disabled={isSaving}
            aria-busy={isSaving}
          >
            {isSaving ? "Creating…" : "Create account"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
