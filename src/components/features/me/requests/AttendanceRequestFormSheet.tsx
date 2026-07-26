import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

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
import { useCreateAttendanceRequestMutation } from "@/store/apis/attendance-request.api"

import {
  attendanceRequestFormSchema,
  type AttendanceRequestFormValues,
} from "./AttendanceRequestForm.schema"
import type { AttendanceRequestSheetMode } from "./request.types"

type AttendanceRequestFormSheetProps = {
  mode: AttendanceRequestSheetMode
  onClose: () => void
}

const REQUEST_TYPE_OPTIONS = [
  { value: "MISSING_CHECKIN", label: "Missing check-in" },
  { value: "MISSING_CHECKOUT", label: "Missing check-out" },
  { value: "WRONG_TIME", label: "Wrong time" },
  { value: "FULL_DAY_ABSENT", label: "Marked absent incorrectly" },
  { value: "WORK_FROM_HOME", label: "Work from home" },
] as const

export const AttendanceRequestFormSheet = ({
  mode,
  onClose,
}: AttendanceRequestFormSheetProps) => {
  const open = mode !== null
  const [create, { isLoading }] = useCreateAttendanceRequestMutation()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AttendanceRequestFormValues>({
    resolver: zodResolver(attendanceRequestFormSchema),
    defaultValues: {
      attendanceDate: format(new Date(), "yyyy-MM-dd"),
      requestType: "MISSING_CHECKIN",
      requestedCheckIn: "",
      requestedCheckOut: "",
      reason: "",
      supportingDoc: "",
    },
  })

  useEffect(() => {
    if (!open) {
      return
    }
    reset({
      attendanceDate: format(new Date(), "yyyy-MM-dd"),
      requestType: "MISSING_CHECKIN",
      requestedCheckIn: "",
      requestedCheckOut: "",
      reason: "",
      supportingDoc: "",
    })
  }, [open, reset])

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
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Request attendance correction</SheetTitle>
          <SheetDescription>
            Submit a correction for a missing or incorrect punch.
          </SheetDescription>
        </SheetHeader>
        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-1"
          onSubmit={onSubmit}
          noValidate
        >
          <Field data-invalid={Boolean(errors.attendanceDate)}>
            <FieldLabel htmlFor="att-req-date">Date</FieldLabel>
            <Input
              id="att-req-date"
              type="date"
              aria-invalid={Boolean(errors.attendanceDate)}
              {...register("attendanceDate")}
            />
            {errors.attendanceDate ? (
              <FieldError>{errors.attendanceDate.message}</FieldError>
            ) : null}
          </Field>
          <Field data-invalid={Boolean(errors.requestType)}>
            <FieldLabel htmlFor="att-req-type">Request type</FieldLabel>
            <select
              id="att-req-type"
              className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
              aria-invalid={Boolean(errors.requestType)}
              {...register("requestType")}
            >
              {REQUEST_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.requestType ? (
              <FieldError>{errors.requestType.message}</FieldError>
            ) : null}
          </Field>
          <Field>
            <FieldLabel htmlFor="att-req-in">Requested check-in</FieldLabel>
            <Input
              id="att-req-in"
              type="datetime-local"
              {...register("requestedCheckIn")}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="att-req-out">Requested check-out</FieldLabel>
            <Input
              id="att-req-out"
              type="datetime-local"
              {...register("requestedCheckOut")}
            />
          </Field>
          <Field data-invalid={Boolean(errors.reason)}>
            <FieldLabel htmlFor="att-req-reason">Reason</FieldLabel>
            <textarea
              id="att-req-reason"
              rows={4}
              className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-3 aria-invalid:border-destructive"
              aria-invalid={Boolean(errors.reason)}
              {...register("reason")}
            />
            {errors.reason ? (
              <FieldError>{errors.reason.message}</FieldError>
            ) : null}
          </Field>
          <SheetFooter className="mt-auto gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} aria-busy={isLoading}>
              {isLoading ? "Submitting…" : "Submit"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
