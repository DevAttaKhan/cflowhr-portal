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
import { extractErrorMessage } from "@/lib/error"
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

  const handleCancel = () => {
    reset({ approverNote: "" })
    onClose()
  }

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
    } catch (err) {
      toast.error(
        extractErrorMessage(err) ??
          (isReject ? "Failed to reject request" : "Failed to approve request")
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
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-2xl">
        <SheetHeader className="border-b px-6 py-5">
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
          id="review-leave-request-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="approver-note">
              {isReject ? (
                <>
                  Rejection note <span className="text-destructive">*</span>
                </>
              ) : (
                <>
                  Note{" "}
                  <span className="text-muted-foreground text-xs font-normal">
                    (optional)
                  </span>
                </>
              )}
            </FieldLabel>
            <textarea
              id="approver-note"
              rows={4}
              placeholder={
                isReject
                  ? "Explain why this request is rejected…"
                  : "Optional note for the employee…"
              }
              aria-label="Approver note"
              className={cn(
                "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[96px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]",
                errors.approverNote && "border-destructive"
              )}
              {...register("approverNote")}
            />
            <FieldError errors={[errors.approverNote]} />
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
            form="review-leave-request-form"
            variant={isReject ? "destructive" : "default"}
            disabled={isSaving}
            aria-busy={isSaving}
          >
            {isSaving ? "Saving…" : isReject ? "Reject" : "Approve"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
