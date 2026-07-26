import { zodResolver } from "@hookform/resolvers/zod"
import { useAbility } from "@casl/react"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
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
import { useCreateUserMutation } from "@/store/apis/user.api"
import { useGetRolesQuery } from "@/store/apis/role.api"

import { RoleMultiSelect } from "./RoleMultiSelect"
import {
  userCreateFormSchema,
  type UserCreateFormValues,
} from "./UserForm.schema"
import type { UserCreateSheetMode } from "./user.types"

type UserCreateSheetProps = {
  mode: UserCreateSheetMode
  onClose: () => void
}

export const UserCreateSheet = ({ mode, onClose }: UserCreateSheetProps) => {
  const ability = useAbility<AppAbility>()
  const canManagePlatform =
    ability.can("manage", "all") || ability.can("manage", "platform")
  const { data: roles = [] } = useGetRolesQuery()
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
    if (mode === null) {
      return
    }
    reset({
      email: "",
      fullName: "",
      phone: "",
      password: "",
      roleIds: [],
    })
  }, [mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await create({
        email: values.email,
        fullName: values.fullName,
        phone: values.phone || null,
        ...(values.password ? { password: values.password } : {}),
        ...(values.roleIds.length ? { roleIds: values.roleIds } : {}),
      }).unwrap()
      toast.success(
        values.password
          ? "User created"
          : "User invited — set a password to activate"
      )
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to create user")
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Create user</SheetTitle>
          <SheetDescription>
            Leave password empty to invite the user (status INVITED) until a
            password is set.
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4"
          onSubmit={onSubmit}
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="user-email">
              Email <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="user-email"
              type="email"
              autoComplete="off"
              {...register("email")}
              className={cn(errors.email && "border-destructive")}
              aria-invalid={!!errors.email}
            />
            <FieldError errors={[errors.email]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="user-fullName">
              Full name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="user-fullName"
              {...register("fullName")}
              className={cn(errors.fullName && "border-destructive")}
              aria-invalid={!!errors.fullName}
            />
            <FieldError errors={[errors.fullName]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="user-phone">Phone</FieldLabel>
            <Input
              id="user-phone"
              {...register("phone")}
              className={cn(errors.phone && "border-destructive")}
              aria-invalid={!!errors.phone}
            />
            <FieldError errors={[errors.phone]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="user-password">Password</FieldLabel>
            <Input
              id="user-password"
              type="password"
              autoComplete="new-password"
              {...register("password")}
              className={cn(errors.password && "border-destructive")}
              aria-invalid={!!errors.password}
            />
            <FieldDescription>
              Optional. Minimum 8 characters when provided.
            </FieldDescription>
            <FieldError errors={[errors.password]} />
          </Field>

          <RoleMultiSelect
            roles={assignableRoles}
            value={roleIds}
            onChange={(ids) =>
              setValue("roleIds", ids, { shouldValidate: true, shouldDirty: true })
            }
            error={errors.roleIds?.message}
          />

          <SheetFooter className="mt-auto gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} aria-busy={isSaving}>
              {isSaving ? "Creating…" : "Create user"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
