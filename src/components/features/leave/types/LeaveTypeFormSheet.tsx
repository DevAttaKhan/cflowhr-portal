import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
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
import {
  useCreateLeaveTypeMutation,
  useUpdateLeaveTypeMutation,
} from "@/store/apis/leave-type.api"

import {
  leaveTypeFormSchema,
  type LeaveTypeFormValues,
} from "./LeaveTypeForm.schema"
import type { LeaveTypeSheetMode } from "./leave-type.types"

type LeaveTypeFormSheetProps = {
  mode: LeaveTypeSheetMode | null
  onClose: () => void
}

const defaultValues: LeaveTypeFormValues = {
  name: "",
  code: "",
  defaultDays: 0,
  isPaid: true,
  carryForward: false,
  maxCarryDays: 0,
  requiresApproval: true,
  minNoticeDays: 0,
  isActive: true,
}

export const LeaveTypeFormSheet = ({
  mode,
  onClose,
}: LeaveTypeFormSheetProps) => {
  const isEdit = mode?.type === "edit"
  const leaveType = isEdit ? mode.leaveType : null

  const [create, { isLoading: isCreating }] = useCreateLeaveTypeMutation()
  const [update, { isLoading: isUpdating }] = useUpdateLeaveTypeMutation()
  const isSaving = isCreating || isUpdating

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<LeaveTypeFormValues>({
    resolver: zodResolver(leaveTypeFormSchema),
    defaultValues,
  })

  const isPaid = useWatch({ control, name: "isPaid" })
  const carryForward = useWatch({ control, name: "carryForward" })
  const requiresApproval = useWatch({ control, name: "requiresApproval" })
  const isActive = useWatch({ control, name: "isActive" })

  useEffect(() => {
    if (mode === null) {
      return
    }
    if (mode.type === "edit") {
      reset({
        name: mode.leaveType.name,
        code: mode.leaveType.code,
        defaultDays: mode.leaveType.defaultDays,
        isPaid: mode.leaveType.isPaid,
        carryForward: mode.leaveType.carryForward,
        maxCarryDays: mode.leaveType.maxCarryDays,
        requiresApproval: mode.leaveType.requiresApproval,
        minNoticeDays: mode.leaveType.minNoticeDays,
        isActive: mode.leaveType.isActive,
      })
      return
    }
    reset(defaultValues)
  }, [mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      ...values,
      code: values.code.trim().toUpperCase(),
      name: values.name.trim(),
    }
    try {
      if (isEdit && leaveType) {
        await update({ id: leaveType.id, body: payload }).unwrap()
        toast.success("Leave type updated")
      } else {
        await create(payload).unwrap()
        toast.success("Leave type created")
      }
      onClose()
    } catch {
      toast.error(
        isEdit ? "Failed to update leave type" : "Failed to create leave type"
      )
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit leave type" : "Add leave type"}</SheetTitle>
          <SheetDescription>
            Configure default days, approval, and notice rules.
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4"
          onSubmit={onSubmit}
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="leave-type-name">Name</FieldLabel>
            <Input
              id="leave-type-name"
              aria-label="Leave type name"
              {...register("name")}
            />
            <FieldError>{errors.name?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="leave-type-code">Code</FieldLabel>
            <Input
              id="leave-type-code"
              aria-label="Leave type code"
              className="font-mono uppercase"
              {...register("code")}
            />
            <FieldError>{errors.code?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="leave-type-default-days">Default days</FieldLabel>
            <Input
              id="leave-type-default-days"
              type="number"
              min={0}
              aria-label="Default days per year"
              {...register("defaultDays", { valueAsNumber: true })}
            />
            <FieldError>{errors.defaultDays?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="leave-type-notice">Min notice days</FieldLabel>
            <Input
              id="leave-type-notice"
              type="number"
              min={0}
              aria-label="Minimum notice days"
              {...register("minNoticeDays", { valueAsNumber: true })}
            />
            <FieldError>{errors.minNoticeDays?.message}</FieldError>
          </Field>

          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="leave-type-paid">Paid leave</FieldLabel>
            <Switch
              id="leave-type-paid"
              checked={isPaid}
              onCheckedChange={(checked) => setValue("isPaid", checked)}
              aria-label="Paid leave"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="leave-type-approval">Requires approval</FieldLabel>
            <Switch
              id="leave-type-approval"
              checked={requiresApproval}
              onCheckedChange={(checked) =>
                setValue("requiresApproval", checked)
              }
              aria-label="Requires approval"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="leave-type-carry">Carry forward</FieldLabel>
            <Switch
              id="leave-type-carry"
              checked={carryForward}
              onCheckedChange={(checked) => setValue("carryForward", checked)}
              aria-label="Carry forward"
            />
          </div>

          <Field>
            <FieldLabel htmlFor="leave-type-max-carry">Max carry days</FieldLabel>
            <Input
              id="leave-type-max-carry"
              type="number"
              min={0}
              disabled={!carryForward}
              aria-label="Maximum carry-forward days"
              {...register("maxCarryDays", { valueAsNumber: true })}
            />
            <FieldError>{errors.maxCarryDays?.message}</FieldError>
          </Field>

          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="leave-type-active">Active</FieldLabel>
            <Switch
              id="leave-type-active"
              checked={isActive}
              onCheckedChange={(checked) => setValue("isActive", checked)}
              aria-label="Active"
            />
          </div>

          <SheetFooter className="mt-auto gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving…" : isEdit ? "Save changes" : "Create"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
