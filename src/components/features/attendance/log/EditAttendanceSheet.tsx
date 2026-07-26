import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common/SelectDropdown"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatAttendanceDate } from "@/lib/attendance/format-dates"
import { extractErrorMessage } from "@/lib/error"
import { cn } from "@/lib/utils"
import { useUpdateAttendanceMutation } from "@/store/apis/attendance.api"

import { ATTENDANCE_STATUS_EDIT_OPTIONS } from "./attendance-log.options"
import {
  editAttendanceFormSchema,
  type EditAttendanceFormValues,
} from "./EditAttendanceForm.schema"
import type { EditAttendanceSheetMode } from "./edit-attendance.types"

type EditAttendanceSheetProps = {
  mode: EditAttendanceSheetMode | null
  onClose: () => void
}

export const EditAttendanceSheet = ({
  mode,
  onClose,
}: EditAttendanceSheetProps) => {
  const attendance = mode?.type === "edit" ? mode.attendance : null
  const [update, { isLoading: isSaving }] = useUpdateAttendanceMutation()

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<EditAttendanceFormValues>({
    resolver: zodResolver(editAttendanceFormSchema),
    defaultValues: { status: "PRESENT", notes: "" },
  })

  const status = useWatch({
    control,
    name: "status",
    defaultValue: "PRESENT",
  })

  useEffect(() => {
    if (mode === null || mode.type !== "edit") {
      return
    }
    reset({
      status: mode.attendance.status,
      notes: mode.attendance.notes ?? "",
    })
  }, [mode, reset])

  const handleCancel = () => {
    reset({ status: "PRESENT", notes: "" })
    onClose()
  }

  const handleStatusChange = (option: {
    id: EditAttendanceFormValues["status"]
    label: string
  }) => {
    setValue("status", option.id, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!attendance) {
      return
    }
    try {
      await update({
        id: attendance.id,
        body: {
          status: values.status,
          notes: values.notes?.trim() || null,
        },
      }).unwrap()
      toast.success("Attendance updated")
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to update attendance")
    }
  })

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
          <SheetTitle>Edit attendance</SheetTitle>
          <SheetDescription>
            {attendance
              ? `${attendance.employee?.fullName ?? "Employee"} · ${formatAttendanceDate(attendance.date)}`
              : "Update status or notes for this day."}
          </SheetDescription>
        </SheetHeader>

        <form
          id="edit-attendance-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          <SelectDropdown
            label={
              <>
                Status <span className="text-destructive">*</span>
              </>
            }
            placeholder="Select status…"
            options={ATTENDANCE_STATUS_EDIT_OPTIONS}
            value={status}
            onChange={handleStatusChange}
            displayKey="label"
            valueKey="id"
            searchable={false}
            error={errors.status?.message}
            triggerClassName="h-10 w-full justify-between font-normal"
          />

          <Field>
            <FieldLabel htmlFor="att-edit-notes">
              Notes{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </FieldLabel>
            <textarea
              id="att-edit-notes"
              rows={4}
              placeholder="Add a note for HR or the employee…"
              className={cn(
                "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[96px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
                errors.notes && "border-destructive"
              )}
              {...register("notes")}
              aria-invalid={!!errors.notes}
            />
            <FieldError errors={[errors.notes]} />
          </Field>
        </form>

        <SheetFooter className="gap-2 border-t px-6 py-4">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-attendance-form"
            disabled={isSaving}
            aria-busy={isSaving}
          >
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
