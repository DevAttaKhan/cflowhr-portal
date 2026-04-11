import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { CircularLoader } from "@/components/common"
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
import {
  useCreateDesignationMutation,
  useUpdateDesignationMutation,
} from "@/store/apis/designation.api"

import {
  designationFormSchema,
  type DesignationFormValues,
} from "./DesignationForm.schema"
import type { DesignationSheetMode } from "./designation.types"

type DesignationFormSheetProps = {
  mode: DesignationSheetMode | null
  onClose: () => void
}

export const DesignationFormSheet = ({
  mode,
  onClose,
}: DesignationFormSheetProps) => {
  const isEdit = mode?.type === "edit"
  const designation = isEdit ? mode.designation : null

  const [create, { isLoading: isCreating }] = useCreateDesignationMutation()
  const [update, { isLoading: isUpdating }] = useUpdateDesignationMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DesignationFormValues>({
    resolver: zodResolver(designationFormSchema),
    defaultValues: { title: "" },
  })

  useEffect(() => {
    if (mode === null) {
      return
    }
    if (mode.type === "edit") {
      reset({ title: mode.designation.title })
      return
    }
    reset({ title: "" })
  }, [mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (isEdit && designation) {
        await update({
          id: designation.id,
          body: { title: values.title },
        }).unwrap()
        toast.success("Designation updated")
      } else {
        await create({ title: values.title }).unwrap()
        toast.success("Designation created")
      }
      onClose()
    } catch (err) {
      toast.error(
        extractErrorMessage(err) ??
          (isEdit
            ? "Failed to update designation"
            : "Failed to create designation"),
      )
    }
  })

  const handleCancel = () => {
    reset({ title: "" })
    onClose()
  }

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
            {isEdit ? "Edit designation" : "New designation"}
          </SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the job title. It must stay unique within your organisation."
              : "Add a job title (e.g. Software Engineer). Titles are unique per organisation."}
          </SheetDescription>
        </SheetHeader>

        <form
          id="designation-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="designation-title">
              Title <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="designation-title"
              placeholder="e.g. Senior Accountant"
              disabled={isSaving}
              {...register("title")}
              className={cn(errors.title && "border-destructive")}
              aria-invalid={!!errors.title}
            />
            <FieldError errors={[errors.title]} />
          </Field>
        </form>

        <SheetFooter className="gap-2 border-t px-6 py-4">
          <Button
            variant="outline"
            type="button"
            disabled={isSaving}
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="designation-form"
            disabled={isSaving}
            aria-busy={isSaving}
            className="min-w-[8.5rem]"
          >
            {isSaving ? (
              <CircularLoader
                label={isEdit ? "Saving designation" : "Creating designation"}
              />
            ) : isEdit ? (
              "Save changes"
            ) : (
              "Create designation"
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
