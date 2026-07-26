import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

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
import {
  useApproveAttendanceRequestMutation,
  useRejectAttendanceRequestMutation,
} from "@/store/apis/attendance-request.api"

import type { ReviewAttendanceMode } from "./request.types"

const reviewAttendanceFormSchema = z.object({
  reviewerNote: z
    .string()
    .trim()
    .max(2000, "Note must be 2000 characters or less")
    .optional()
    .or(z.literal("")),
})

type ReviewAttendanceFormValues = z.infer<typeof reviewAttendanceFormSchema>

type ReviewAttendanceRequestSheetProps = {
  mode: ReviewAttendanceMode
  onClose: () => void
}

export const ReviewAttendanceRequestSheet = ({
  mode,
  onClose,
}: ReviewAttendanceRequestSheetProps) => {
  const [approve, { isLoading: isApproving }] =
    useApproveAttendanceRequestMutation()
  const [reject, { isLoading: isRejecting }] =
    useRejectAttendanceRequestMutation()
  const isSaving = isApproving || isRejecting

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewAttendanceFormValues>({
    resolver: zodResolver(reviewAttendanceFormSchema),
    defaultValues: { reviewerNote: "" },
  })

  useEffect(() => {
    if (mode === null) {
      return
    }
    reset({ reviewerNote: "" })
  }, [mode, reset])

  const handleCancel = () => {
    reset({ reviewerNote: "" })
    onClose()
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!mode) {
      return
    }
    const body = {
      reviewerNote: values.reviewerNote?.trim() || null,
    }
    try {
      if (mode.type === "approve") {
        await approve({ id: mode.request.id, body }).unwrap()
        toast.success("Request approved")
      } else {
        await reject({ id: mode.request.id, body }).unwrap()
        toast.success("Request rejected")
      }
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to review request")
    }
  })

  const request = mode?.type === "approve" || mode?.type === "reject"
    ? mode.request
    : null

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
            {mode?.type === "approve" ? "Approve request" : "Reject request"}
          </SheetTitle>
          <SheetDescription>
            {request
              ? `${request.employee?.fullName ?? "Employee"} · ${formatAttendanceDate(request.attendanceDate)}`
              : "Optionally add a note for the employee."}
          </SheetDescription>
        </SheetHeader>

        <form
          id="review-attendance-request-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="att-review-note">
              Reviewer note{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </FieldLabel>
            <textarea
              id="att-review-note"
              rows={4}
              placeholder="Add a note for the employee…"
              className={cn(
                "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[96px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]",
                errors.reviewerNote && "border-destructive"
              )}
              aria-invalid={Boolean(errors.reviewerNote)}
              {...register("reviewerNote")}
            />
            <FieldError errors={[errors.reviewerNote]} />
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
            form="review-attendance-request-form"
            variant={mode?.type === "reject" ? "destructive" : "default"}
            disabled={isSaving}
            aria-busy={isSaving}
          >
            {isSaving
              ? "Saving…"
              : mode?.type === "approve"
                ? "Approve"
                : "Reject"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
