import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import {
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
} from "@/store/apis/department.api"

import {
  departmentFormSchema,
  type DepartmentFormValues,
} from "./DepartmentForm.schema"
import type { DepartmentSheetMode } from "./department.types"

type DepartmentFormSheetProps = {
  mode: DepartmentSheetMode | null
  onClose: () => void
}

export const DepartmentFormSheet = ({
  mode,
  onClose,
}: DepartmentFormSheetProps) => {
  const isEdit = mode?.type === "edit"
  const department = isEdit ? mode.department : null

  const [create, { isLoading: isCreating }] = useCreateDepartmentMutation()
  const [update, { isLoading: isUpdating }] = useUpdateDepartmentMutation()
  const isSaving = isCreating || isUpdating

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: { name: "", code: "", description: "", isActive: true },
  })

  const isActive = useWatch({
    control,
    name: "isActive",
    defaultValue: true,
  })

  useEffect(() => {
    if (mode === null) {
      return
    }
    if (mode.type === "edit") {
      reset({
        name: mode.department.name,
        code: mode.department.code ?? "",
        description: mode.department.description ?? "",
        isActive: mode.department.isActive,
      })
      return
    }
    reset({ name: "", code: "", description: "", isActive: true })
  }, [mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      name: values.name,
      code: values.code?.trim().toUpperCase() || null,
      description: values.description?.trim() || null,
      isActive: values.isActive,
    }
    try {
      if (isEdit && department) {
        await update({ id: department.id, body: payload }).unwrap()
        toast.success("Department updated")
      } else {
        await create(payload).unwrap()
        toast.success("Department created")
      }
      onClose()
    } catch {
      toast.error(
        isEdit ? "Failed to update department" : "Failed to create department"
      )
    }
  })

  const handleCancel = () => {
    reset({ name: "", code: "", description: "", isActive: true })
    onClose()
  }

  const handleIsActiveChange = (checked: boolean) => {
    setValue("isActive", checked, { shouldValidate: true, shouldDirty: true })
  }

  return (
    <Sheet
      open={mode !== null}
      onOpenChange={(open) => {
        if (!open) {
          handleCancel()
        }
      }}
    >
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle>
            {isEdit ? "Edit Department" : "New Department"}
          </SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the department's name, code, or description."
              : "Add a new department to your organisation."}
          </SheetDescription>
        </SheetHeader>

        <form
          id="department-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="dept-name">
              Name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="dept-name"
              placeholder="e.g. Engineering"
              {...register("name")}
              className={cn(errors.name && "border-destructive")}
              aria-invalid={!!errors.name}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="dept-code">
              Code{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional · max 10 chars)
              </span>
            </FieldLabel>
            <Input
              id="dept-code"
              placeholder="e.g. ENG"
              maxLength={10}
              className={cn(
                "uppercase",
                errors.code && "border-destructive"
              )}
              {...register("code")}
              aria-invalid={!!errors.code}
            />
            <FieldError errors={[errors.code]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="dept-desc">
              Description{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </FieldLabel>
            <textarea
              id="dept-desc"
              rows={3}
              placeholder="Brief description of this department…"
              className={cn(
                "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
                errors.description && "border-destructive"
              )}
              {...register("description")}
              aria-invalid={!!errors.description}
            />
            <FieldError errors={[errors.description]} />
          </Field>

          <div
            className={cn(
              "flex items-center justify-between gap-4 rounded-lg border border-dashed bg-muted/25 px-4 py-3",
              errors.isActive && "border-destructive/60"
            )}
          >
            <div className="grid min-w-0 gap-0.5">
              <FieldLabel htmlFor="dept-active" className="cursor-pointer">
                Active
              </FieldLabel>
              <FieldDescription>
                Inactive departments are hidden from assignment forms.
              </FieldDescription>
            </div>
            <Switch
              id="dept-active"
              checked={isActive}
              onCheckedChange={handleIsActiveChange}
              disabled={isSaving}
              aria-invalid={!!errors.isActive}
              aria-label="Department active status"
            />
          </div>
          {errors.isActive ? (
            <FieldError errors={[errors.isActive]} />
          ) : null}
        </form>

        <SheetFooter className="gap-2 border-t px-6 py-4">
          <Button
            variant="outline"
            type="button"
            disabled={isSaving}
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button type="submit" form="department-form" disabled={isSaving}>
            {isSaving
              ? "Saving…"
              : isEdit
                ? "Save changes"
                : "Create department"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
