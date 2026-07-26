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
import { cn } from "@/lib/utils"
import { useReviewGeoViolationMutation } from "@/store/apis/geo-violation.api"
import type { GeoViolation } from "@/types/geo-violation.interface"

import { GeoViolationDetails } from "./GeoViolationDetails"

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
    if (!open) {
      return
    }
    reset({ reviewNote: violation?.reviewNote ?? "" })
  }, [open, violation, reset])

  const handleCancel = () => {
    reset({ reviewNote: "" })
    onClose()
  }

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
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleCancel()
        }
      }}
    >
      <SheetContent className="flex w-full flex-col gap-0 !max-w-lg">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle>Review geo violation</SheetTitle>
          <SheetDescription>
            Confirm you have reviewed this location anomaly.
          </SheetDescription>
        </SheetHeader>

        <form
          id="review-geo-violation-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          {violation ? <GeoViolationDetails violation={violation} /> : null}

          <Field>
            <FieldLabel htmlFor="geo-review-note">
              Review note{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </FieldLabel>
            <textarea
              id="geo-review-note"
              rows={4}
              placeholder="Add context for HR or the employee…"
              className={cn(
                "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[96px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
              )}
              {...register("reviewNote")}
            />
          </Field>
        </form>

        <SheetFooter className="gap-2 border-t px-6 py-4">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="review-geo-violation-form"
            disabled={isLoading}
            aria-busy={isLoading}
          >
            {isLoading ? "Saving…" : "Mark reviewed"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
