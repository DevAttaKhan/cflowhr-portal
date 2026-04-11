import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { CircularLoader } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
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
import { extractErrorMessage } from "@/lib/error"
import { cn } from "@/lib/utils"
import {
  useCreateShiftMutation,
  useUpdateShiftMutation,
} from "@/store/apis/shift.api"

import { shiftFormSchema, type ShiftFormValues } from "./ShiftForm.schema"
import type { ShiftSheetMode } from "./shift.types"
import { WorkingDaysToggleGroup } from "./WorkingDaysToggleGroup"

const defaultForm: ShiftFormValues = {
  name: "",
  startTime: "09:00",
  endTime: "18:00",
  breakMinutes: 60,
  workingDays: [1, 2, 3, 4, 5],
  graceMinutes: 10,
  overtimeAfterMinutes: 0,
  isActive: true,
}

type ShiftFormSheetProps = {
  mode: ShiftSheetMode | null
  onClose: () => void
}

export const ShiftFormSheet = ({ mode, onClose }: ShiftFormSheetProps) => {
  const isEdit = mode?.type === "edit"
  const shift = isEdit ? mode.shift : null

  const [create, { isLoading: isCreating }] = useCreateShiftMutation()
  const [update, { isLoading: isUpdating }] = useUpdateShiftMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ShiftFormValues>({
    resolver: zodResolver(shiftFormSchema),
    defaultValues: defaultForm,
  })

  const workingDays = watch("workingDays")
  const isActive = watch("isActive")

  useEffect(() => {
    if (mode === null) {
      return
    }
    if (mode.type === "edit") {
      const s = mode.shift
      reset({
        name: s.name,
        startTime: s.startTime,
        endTime: s.endTime,
        breakMinutes: s.breakMinutes,
        workingDays: [...s.workingDays].sort((a, b) => a - b),
        graceMinutes: s.graceMinutes,
        overtimeAfterMinutes: s.overtimeAfterMinutes,
        isActive: s.isActive,
      })
      return
    }
    reset(defaultForm)
  }, [mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      name: values.name,
      startTime: values.startTime,
      endTime: values.endTime,
      breakMinutes: values.breakMinutes,
      workingDays: [...values.workingDays].sort((a, b) => a - b),
      graceMinutes: values.graceMinutes,
      overtimeAfterMinutes: values.overtimeAfterMinutes,
      isActive: values.isActive,
    }
    try {
      if (isEdit && shift) {
        await update({ id: shift.id, body: payload }).unwrap()
        toast.success("Shift updated")
      } else {
        await create(payload).unwrap()
        toast.success("Shift created")
      }
      onClose()
    } catch (err) {
      toast.error(
        extractErrorMessage(err) ??
          (isEdit ? "Failed to update shift" : "Failed to create shift")
      )
    }
  })

  const handleCancel = () => {
    reset(defaultForm)
    onClose()
  }

  const handleWorkingDaysChange = (days: number[]) => {
    setValue("workingDays", days, { shouldValidate: true, shouldDirty: true })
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
      <SheetContent className="flex flex-col gap-0 sm:max-w-lg">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle>{isEdit ? "Edit shift" : "New shift"}</SheetTitle>
          <SheetDescription>
            Set working hours and which days this shift applies.
          </SheetDescription>
        </SheetHeader>

        <form
          id="shift-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="shift-name">
              Name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="shift-name"
              placeholder="e.g. Morning shift"
              disabled={isSaving}
              {...register("name")}
              className={cn(errors.name && "border-destructive")}
              aria-invalid={!!errors.name}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="shift-start">Start</FieldLabel>
              <Input
                id="shift-start"
                type="time"
                step={60}
                disabled={isSaving}
                {...register("startTime")}
                className={cn(errors.startTime && "border-destructive")}
                aria-invalid={!!errors.startTime}
              />
              <FieldError errors={[errors.startTime]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="shift-end">End</FieldLabel>
              <Input
                id="shift-end"
                type="time"
                step={60}
                disabled={isSaving}
                {...register("endTime")}
                className={cn(errors.endTime && "border-destructive")}
                aria-invalid={!!errors.endTime}
              />
              <FieldError errors={[errors.endTime]} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="shift-break">Break (min)</FieldLabel>
              <Input
                id="shift-break"
                type="number"
                min={0}
                disabled={isSaving}
                {...register("breakMinutes", { valueAsNumber: true })}
                className={cn(errors.breakMinutes && "border-destructive")}
                aria-invalid={!!errors.breakMinutes}
              />
              <FieldError errors={[errors.breakMinutes]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="shift-grace">Grace (min)</FieldLabel>
              <Input
                id="shift-grace"
                type="number"
                min={0}
                disabled={isSaving}
                {...register("graceMinutes", { valueAsNumber: true })}
                className={cn(errors.graceMinutes && "border-destructive")}
                aria-invalid={!!errors.graceMinutes}
              />
              <FieldError errors={[errors.graceMinutes]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="shift-ot">OT after (min)</FieldLabel>
              <Input
                id="shift-ot"
                type="number"
                min={0}
                disabled={isSaving}
                {...register("overtimeAfterMinutes", { valueAsNumber: true })}
                className={cn(
                  errors.overtimeAfterMinutes && "border-destructive"
                )}
                aria-invalid={!!errors.overtimeAfterMinutes}
              />
              <FieldError errors={[errors.overtimeAfterMinutes]} />
            </Field>
          </div>

          <Field>
            <FieldLabel>Working days</FieldLabel>

            <WorkingDaysToggleGroup
              value={workingDays ?? []}
              onChange={handleWorkingDaysChange}
              disabled={isSaving}
              error={errors.workingDays?.message}
            />
          </Field>

          <div
            className={cn(
              "flex items-center justify-between gap-4 rounded-lg border border-dashed bg-muted/25 px-4 py-3",
              errors.isActive && "border-destructive/60"
            )}
          >
            <div className="grid min-w-0 gap-0.5">
              <FieldLabel htmlFor="shift-active" className="cursor-pointer">
                Active
              </FieldLabel>
              <FieldDescription>
                Inactive shifts stay in the list but can be hidden from
                assignment UIs later.
              </FieldDescription>
            </div>
            <Switch
              id="shift-active"
              checked={isActive}
              onCheckedChange={handleIsActiveChange}
              disabled={isSaving}
              aria-invalid={!!errors.isActive}
              aria-label="Shift active"
            />
          </div>
          {errors.isActive ? <FieldError errors={[errors.isActive]} /> : null}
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
          <Button
            type="submit"
            form="shift-form"
            disabled={isSaving}
            aria-busy={isSaving}
            className="min-w-[8.5rem]"
          >
            {isSaving ? (
              <CircularLoader
                label={isEdit ? "Saving shift" : "Creating shift"}
              />
            ) : isEdit ? (
              "Save changes"
            ) : (
              "Create shift"
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
