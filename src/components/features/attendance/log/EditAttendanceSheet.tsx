import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { extractErrorMessage } from "@/lib/error"
import { useUpdateAttendanceMutation } from "@/store/apis/attendance.api"
import type { Attendance, AttendanceStatus } from "@/types/attendance.interface"

type EditAttendanceSheetProps = {
  attendance: Attendance | null
  onClose: () => void
}

type EditFormValues = {
  status: AttendanceStatus
  notes: string
}

const STATUS_OPTIONS: AttendanceStatus[] = [
  "PRESENT",
  "ABSENT",
  "LATE",
  "HALF_DAY",
  "ON_LEAVE",
  "HOLIDAY",
  "WEEKEND",
  "WORK_FROM_HOME",
]

export const EditAttendanceSheet = ({
  attendance,
  onClose,
}: EditAttendanceSheetProps) => {
  const open = attendance !== null
  const [update, { isLoading }] = useUpdateAttendanceMutation()
  const { register, handleSubmit, reset } = useForm<EditFormValues>({
    defaultValues: { status: "PRESENT", notes: "" },
  })

  useEffect(() => {
    if (!attendance) {
      return
    }
    reset({
      status: attendance.status,
      notes: attendance.notes ?? "",
    })
  }, [attendance, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (!attendance) {
      return
    }
    try {
      await update({
        id: attendance.id,
        body: {
          status: values.status,
          notes: values.notes.trim() || null,
        },
      }).unwrap()
      toast.success("Attendance updated")
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to update attendance")
    }
  })

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Edit attendance</SheetTitle>
          <SheetDescription>
            Update status or notes for this day.
          </SheetDescription>
        </SheetHeader>
        <form className="mt-4 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <Field>
            <FieldLabel htmlFor="att-edit-status">Status</FieldLabel>
            <select
              id="att-edit-status"
              className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
              {...register("status")}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </Field>
          <Field>
            <FieldLabel htmlFor="att-edit-notes">Notes</FieldLabel>
            <textarea
              id="att-edit-notes"
              rows={4}
              className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-3"
              {...register("notes")}
            />
          </Field>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} aria-busy={isLoading}>
              {isLoading ? "Saving…" : "Save"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
