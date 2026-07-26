import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common/SelectDropdown"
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
import { extractErrorMessage } from "@/lib/error"
import { cn } from "@/lib/utils"
import { useCreateAttendanceRequestMutation } from "@/store/apis/attendance-request.api"

import {
  attendanceRequestFormSchema,
  type AttendanceRequestFormValues,
} from "./AttendanceRequestForm.schema"
import { ATTENDANCE_REQUEST_TYPE_OPTIONS } from "./attendance-request.options"
import type { AttendanceRequestSheetMode } from "./request.types"

type AttendanceRequestFormSheetProps = {
  mode: AttendanceRequestSheetMode
  onClose: () => void
}

const defaultValues = (): AttendanceRequestFormValues => ({
  attendanceDate: format(new Date(), "yyyy-MM-dd"),
  requestType: "MISSING_CHECKIN",
  requestedCheckIn: "",
  requestedCheckOut: "",
  reason: "",
  supportingDoc: "",
})

export const AttendanceRequestFormSheet = ({
  mode,
  onClose,
}: AttendanceRequestFormSheetProps) => {
  const [create, { isLoading: isSaving }] = useCreateAttendanceRequestMutation()

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AttendanceRequestFormValues>({
    resolver: zodResolver(attendanceRequestFormSchema),
    defaultValues: defaultValues(),
  })

  const requestType = useWatch({
    control,
    name: "requestType",
    defaultValue: "MISSING_CHECKIN",
  })

  useEffect(() => {
    if (mode === null) {
      return
    }
    reset(defaultValues())
  }, [mode, reset])

  const handleCancel = () => {
    reset(defaultValues())
    onClose()
  }

  const handleRequestTypeChange = (option: {
    id: AttendanceRequestFormValues["requestType"]
    label: string
  }) => {
    setValue("requestType", option.id, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const toIso = (value?: string) => {
        if (!value) {
          return undefined
        }
        const parsed = new Date(value)
        return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
      }
      await create({
        attendanceDate: values.attendanceDate,
        requestType: values.requestType,
        reason: values.reason,
        requestedCheckIn: toIso(values.requestedCheckIn),
        requestedCheckOut: toIso(values.requestedCheckOut),
        supportingDoc: values.supportingDoc || null,
      }).unwrap()
      toast.success("Attendance request submitted")
      onClose()
    } catch (err) {
      toast.error(
        extractErrorMessage(err) ?? "Failed to submit attendance request"
      )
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
      <SheetContent className="flex w-full flex-col gap-0 !max-w-lg">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle>Request attendance correction</SheetTitle>
          <SheetDescription>
            Submit a correction for a missing or incorrect punch.
          </SheetDescription>
        </SheetHeader>

        <form
          id="attendance-request-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          <Field data-invalid={Boolean(errors.attendanceDate)}>
            <FieldLabel htmlFor="att-req-date">
              Date <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="att-req-date"
              type="date"
              className={cn(
                "h-10",
                errors.attendanceDate && "border-destructive"
              )}
              aria-invalid={Boolean(errors.attendanceDate)}
              {...register("attendanceDate")}
            />
            <FieldError errors={[errors.attendanceDate]} />
          </Field>

          <SelectDropdown
            label={
              <>
                Request type <span className="text-destructive">*</span>
              </>
            }
            placeholder="Select type…"
            options={ATTENDANCE_REQUEST_TYPE_OPTIONS}
            value={requestType}
            onChange={handleRequestTypeChange}
            displayKey="label"
            valueKey="id"
            searchable={false}
            error={errors.requestType?.message}
            triggerClassName="h-10 w-full justify-between font-normal"
          />

          <Field>
            <FieldLabel htmlFor="att-req-in">
              Requested check-in{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </FieldLabel>
            <Input
              id="att-req-in"
              type="datetime-local"
              className="h-10"
              {...register("requestedCheckIn")}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="att-req-out">
              Requested check-out{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </FieldLabel>
            <Input
              id="att-req-out"
              type="datetime-local"
              className="h-10"
              {...register("requestedCheckOut")}
            />
          </Field>

          <Field data-invalid={Boolean(errors.reason)}>
            <FieldLabel htmlFor="att-req-reason">
              Reason <span className="text-destructive">*</span>
            </FieldLabel>
            <textarea
              id="att-req-reason"
              rows={4}
              placeholder="Explain what happened and what should be corrected…"
              className={cn(
                "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[96px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]",
                errors.reason && "border-destructive"
              )}
              aria-invalid={Boolean(errors.reason)}
              {...register("reason")}
            />
            <FieldError errors={[errors.reason]} />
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
            form="attendance-request-form"
            disabled={isSaving}
            aria-busy={isSaving}
          >
            {isSaving ? "Submitting…" : "Submit request"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
