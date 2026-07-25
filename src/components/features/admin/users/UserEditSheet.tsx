import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common"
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
import { useUpdateUserMutation } from "@/store/apis/user.api"
import type { UserStatus } from "@/types/auth.interface"

import {
  userEditFormSchema,
  type UserEditFormValues,
} from "./UserForm.schema"
import type { UserEditSheetMode } from "./user.types"

type UserEditSheetProps = {
  mode: UserEditSheetMode
  onClose: () => void
}

type StatusOption = { id: UserStatus; label: string }

const STATUS_OPTIONS: StatusOption[] = [
  { id: "ACTIVE", label: "Active" },
  { id: "INVITED", label: "Invited" },
  { id: "INACTIVE", label: "Inactive" },
  { id: "SUSPENDED", label: "Suspended" },
  { id: "LOCKED", label: "Locked" },
  { id: "PENDING_VERIFICATION", label: "Pending verification" },
]

export const UserEditSheet = ({ mode, onClose }: UserEditSheetProps) => {
  const user = mode?.type === "edit" ? mode.user : null
  const [update, { isLoading: isSaving }] = useUpdateUserMutation()

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserEditFormValues>({
    resolver: zodResolver(userEditFormSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      status: "ACTIVE",
    },
  })

  const status = watch("status")

  useEffect(() => {
    if (!user) {
      return
    }
    reset({
      fullName: user.fullName,
      phone: user.phone ?? "",
      status: user.status,
    })
  }, [user, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (!user) {
      return
    }
    try {
      await update({
        id: user.id,
        body: {
          fullName: values.fullName,
          phone: values.phone || null,
          status: values.status,
        },
      }).unwrap()
      toast.success("User updated")
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to update user")
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Edit user</SheetTitle>
          <SheetDescription>
            {user?.email ?? "Update profile fields. Email cannot be changed."}
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4"
          onSubmit={onSubmit}
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="edit-fullName">
              Full name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="edit-fullName"
              {...register("fullName")}
              className={cn(errors.fullName && "border-destructive")}
              aria-invalid={!!errors.fullName}
            />
            <FieldError errors={[errors.fullName]} />
          </Field>

          <Field>
            <FieldLabel htmlFor="edit-phone">Phone</FieldLabel>
            <Input
              id="edit-phone"
              {...register("phone")}
              className={cn(errors.phone && "border-destructive")}
              aria-invalid={!!errors.phone}
            />
            <FieldError errors={[errors.phone]} />
          </Field>

          <SelectDropdown
            label={
              <>
                Status <span className="text-destructive">*</span>
              </>
            }
            options={STATUS_OPTIONS}
            value={status}
            onChange={(opt) =>
              setValue("status", opt.id, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            displayKey="label"
            valueKey="id"
            searchable={false}
            error={errors.status?.message}
          />

          <SheetFooter className="mt-auto gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} aria-busy={isSaving}>
              {isSaving ? "Saving…" : "Save changes"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
