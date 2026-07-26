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
import { useReviewGeoViolationMutation } from "@/store/apis/geo-violation.api"
import type { GeoViolation } from "@/types/geo-violation.interface"

type ReviewGeoViolationSheetProps = {
  violation: GeoViolation | null
  onClose: () => void
}

type ReviewFormValues = {
  reviewNote: string
}

export const ReviewGeoViolationSheet = ({
  violation,
  onClose,
}: ReviewGeoViolationSheetProps) => {
  const open = violation !== null
  const [review, { isLoading }] = useReviewGeoViolationMutation()
  const { register, handleSubmit, reset } = useForm<ReviewFormValues>({
    defaultValues: { reviewNote: "" },
  })

  useEffect(() => {
    if (open) {
      reset({ reviewNote: violation?.reviewNote ?? "" })
    }
  }, [open, violation, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (!violation) {
      return
    }
    try {
      await review({
        id: violation.id,
        body: {
          isReviewed: true,
          reviewNote: values.reviewNote.trim() || null,
        },
      }).unwrap()
      toast.success("Violation marked as reviewed")
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to review violation")
    }
  })

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Review geo violation</SheetTitle>
          <SheetDescription>
            Confirm you have reviewed this location anomaly.
          </SheetDescription>
        </SheetHeader>
        <form className="mt-4 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <Field>
            <FieldLabel htmlFor="geo-review-note">Review note</FieldLabel>
            <textarea
              id="geo-review-note"
              rows={4}
              className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-3"
              {...register("reviewNote")}
            />
          </Field>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} aria-busy={isLoading}>
              {isLoading ? "Saving…" : "Mark reviewed"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
