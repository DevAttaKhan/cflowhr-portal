import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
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
import { useSetUserPasswordMutation } from "@/store/apis/user.api"

import {
  setPasswordFormSchema,
  type SetPasswordFormValues,
} from "./UserForm.schema"
import type { UserPasswordSheetMode } from "./user.types"

type SetPasswordSheetProps = {
  mode: UserPasswordSheetMode
  onClose: () => void
}

export const SetPasswordSheet = ({ mode, onClose }: SetPasswordSheetProps) => {
  const user = mode?.type === "password" ? mode.user : null
  const [setPassword, { isLoading: isSaving }] = useSetUserPasswordMutation()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordFormSchema),
    defaultValues: { password: "" },
  })

  useEffect(() => {
    if (mode === null) {
      return
    }
    reset({ password: "" })
  }, [mode, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (!user) {
      return
    }
    try {
      await setPassword({
        id: user.id,
        body: { password: values.password },
      }).unwrap()
      toast.success(
        user.status === "INVITED"
          ? "Password set — user is now active"
          : "Password updated"
      )
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to set password")
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Set password</SheetTitle>
          <SheetDescription>
            {user
              ? `Set a login password for ${user.fullName} (${user.email}).`
              : "Set a login password."}
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4"
          onSubmit={onSubmit}
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="set-password">
              New password <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="set-password"
              type="password"
              autoComplete="new-password"
              {...register("password")}
              className={cn(errors.password && "border-destructive")}
              aria-invalid={!!errors.password}
            />
            <FieldDescription>Minimum 8 characters.</FieldDescription>
            <FieldError errors={[errors.password]} />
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
            <Button type="submit" disabled={isSaving} aria-busy={isSaving}>
              {isSaving ? "Saving…" : "Set password"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
