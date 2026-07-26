import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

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
import { cn } from "@/lib/utils"
import {
  useApproveLeaveRequestMutation,
  useRejectLeaveRequestMutation,
} from "@/store/apis/leave-request.api"

import {
  reviewLeaveFormSchema,
  type ReviewLeaveFormValues,
} from "./LeaveRequestForm.schema"
import type { ReviewLeaveMode } from "./request.types"

type ReviewLeaveRequestSheetProps = {
  mode: ReviewLeaveMode | null
  onClose: () => void
}

export const ReviewLeaveRequestSheet = ({
  mode,
  onClose,
}: ReviewLeaveRequestSheetProps) => {
  const isReject = mode?.type === "reject"
  const [approve, { isLoading: isApproving }] = useApproveLeaveRequestMutation()
  const [reject, { isLoading: isRejecting }] = useRejectLeaveRequestMutation()
  const isSaving = isApproving || isRejecting

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewLeaveFormValues>({
    resolver: zodResolver(reviewLeaveFormSchema),
    defaultValues: { approverNote: "" },
  })

  useEffect(() => {
    if (mode === null) {
      return
    }
    reset({ approverNote: "" })
  }, [mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (!mode) {
      return
    }
    const note = values.approverNote?.trim() || null
    if (isReject && !note) {
      toast.error("A note is required when rejecting")
      return
    }
    try {
      if (mode.type === "approve") {
        await approve({
          id: mode.request.id,
          body: { approverNote: note },
        }).unwrap()
        toast.success("Leave request approved")
      } else {
        await reject({
          id: mode.request.id,
          body: { approverNote: note },
        }).unwrap()
        toast.success("Leave request rejected")
      }
      onClose()
    } catch {
      toast.error(
        isReject ? "Failed to reject request" : "Failed to approve request"
      )
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {isReject ? "Reject leave request" : "Approve leave request"}
          </SheetTitle>
          <SheetDescription>
            {mode
              ? `${mode.request.employee?.fullName ?? "Employee"} · ${mode.request.leaveType?.code ?? ""} · ${mode.request.days} day(s)`
              : null}
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4"
          onSubmit={onSubmit}
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="approver-note">
              {isReject ? "Rejection note (required)" : "Note (optional)"}
            </FieldLabel>
            <textarea
              id="approver-note"
              rows={4}
              aria-label="Approver note"
              className={cn(
                "border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex min-h-20 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
              )}
              {...register("approverNote")}
            />
            <FieldError>{errors.approverNote?.message}</FieldError>
          </Field>

          <SheetFooter className="mt-auto gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={isReject ? "destructive" : "default"}
              disabled={isSaving}
            >
              {isSaving
                ? "Saving…"
                : isReject
                  ? "Reject"
                  : "Approve"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
