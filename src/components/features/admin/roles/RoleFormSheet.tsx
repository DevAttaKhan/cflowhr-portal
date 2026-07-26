import { zodResolver } from "@hookform/resolvers/zod"
import { useAbility } from "@casl/react"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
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
import {
  useCreateRoleMutation,
  useUpdateRoleMutation,
} from "@/store/apis/role.api"
import type { RoleScope } from "@/types/auth.interface"

import { roleFormSchema, type RoleFormValues } from "./RoleForm.schema"
import type { RoleSheetMode } from "./role.types"

type RoleFormSheetProps = {
  mode: RoleSheetMode | null
  onClose: () => void
}

type ScopeOption = { id: RoleScope; label: string }

export const RoleFormSheet = ({ mode, onClose }: RoleFormSheetProps) => {
  const isEdit = mode?.type === "edit"
  const ability = useAbility<AppAbility>()
  const canManagePlatform =
    ability.can("manage", "all") || ability.can("manage", "platform")

  const [create, { isLoading: isCreating }] = useCreateRoleMutation()
  const [update, { isLoading: isUpdating }] = useUpdateRoleMutation()
  const isSaving = isCreating || isUpdating

  const scopeOptions = useMemo((): ScopeOption[] => {
    const base: ScopeOption[] = [
      { id: "HR", label: "HR" },
      { id: "EMPLOYEE", label: "Employee" },
      { id: "MANAGER", label: "Manager" },
      { id: "FINANCE", label: "Finance" },
      { id: "OPERATIONS", label: "Operations" },
      { id: "SALES", label: "Sales" },
      { id: "ENGINEERING", label: "Engineering" },
    ]
    if (canManagePlatform) {
      return [{ id: "PLATFORM", label: "Platform" }, ...base]
    }
    return base
  }, [canManagePlatform])

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      code: "",
      name: "",
      description: "",
      scope: "HR",
    },
  })

  const scope = watch("scope")

  useEffect(() => {
    if (mode === null) {
      return
    }
    if (mode.type === "edit") {
      reset({
        code: mode.role.code,
        name: mode.role.name,
        description: mode.role.description ?? "",
        scope: mode.role.scope,
      })
      return
    }
    reset({ code: "", name: "", description: "", scope: "HR" })
  }, [mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (isEdit && mode?.type === "edit") {
        await update({
          id: mode.role.id,
          body: {
            name: values.name,
            description: values.description || null,
            scope: values.scope,
          },
        }).unwrap()
        toast.success("Role updated")
      } else {
        await create({
          code: values.code,
          name: values.name,
          description: values.description || null,
          scope: values.scope,
        }).unwrap()
        toast.success("Role created")
      }
      onClose()
    } catch (err) {
      toast.error(
        extractErrorMessage(err) ??
          (isEdit ? "Failed to update role" : "Failed to create role")
      )
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit role" : "Create role"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the display name, description, or scope. The code cannot change."
              : "Custom roles gate access via assigned permissions."}
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4"
          onSubmit={onSubmit}
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="role-code">
              Code <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="role-code"
              {...register("code")}
              disabled={isEdit}
              className={cn(errors.code && "border-destructive")}
              aria-invalid={!!errors.code}
              placeholder="HR_ASSISTANT"
            />
            <FieldError errors={[errors.code]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="role-name">
              Name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="role-name"
              {...register("name")}
              className={cn(errors.name && "border-destructive")}
              aria-invalid={!!errors.name}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="role-description">Description</FieldLabel>
            <textarea
              id="role-description"
              {...register("description")}
              className={cn(
                "border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex min-h-20 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
                errors.description && "border-destructive"
              )}
              aria-invalid={!!errors.description}
              rows={3}
            />
            <FieldError errors={[errors.description]} />
          </Field>

          <SelectDropdown
            label={
              <>
                Scope <span className="text-destructive">*</span>
              </>
            }
            options={scopeOptions}
            value={scope}
            onChange={(opt) =>
              setValue("scope", opt.id, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            displayKey="label"
            valueKey="id"
            searchable={false}
            error={errors.scope?.message}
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
              {isSaving ? "Saving…" : isEdit ? "Save changes" : "Create role"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
