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
import {
  useApproveAttendanceRequestMutation,
  useRejectAttendanceRequestMutation,
} from "@/store/apis/attendance-request.api"

import type { ReviewAttendanceMode } from "./request.types"

type ReviewAttendanceRequestSheetProps = {
  mode: ReviewAttendanceMode
  onClose: () => void
}

type ReviewFormValues = {
  reviewerNote: string
}

export const ReviewAttendanceRequestSheet = ({
  mode,
  onClose,
}: ReviewAttendanceRequestSheetProps) => {
  const open = mode !== null
  const [approve, { isLoading: isApproving }] =
    useApproveAttendanceRequestMutation()
  const [reject, { isLoading: isRejecting }] =
    useRejectAttendanceRequestMutation()

  const { register, handleSubmit, reset } = useForm<ReviewFormValues>({
    defaultValues: { reviewerNote: "" },
  })

  useEffect(() => {
    if (open) {
      reset({ reviewerNote: "" })
    }
  }, [open, mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (!mode) {
      return
    }
    const body = {
      reviewerNote: values.reviewerNote.trim() || null,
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

  const isLoading = isApproving || isRejecting

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {mode?.type === "approve" ? "Approve request" : "Reject request"}
          </SheetTitle>
          <SheetDescription>
            Optionally add a note for the employee.
          </SheetDescription>
        </SheetHeader>
        <form className="mt-4 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <Field>
            <FieldLabel htmlFor="att-review-note">Reviewer note</FieldLabel>
            <textarea
              id="att-review-note"
              rows={4}
              className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-3"
              {...register("reviewerNote")}
            />
          </Field>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={mode?.type === "reject" ? "destructive" : "default"}
              disabled={isLoading}
              aria-busy={isLoading}
            >
              {isLoading
                ? "Saving…"
                : mode?.type === "approve"
                  ? "Approve"
                  : "Reject"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
