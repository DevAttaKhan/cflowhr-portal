import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common/SelectDropdown"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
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
import { useGetEmployeesPaginatedQuery } from "@/store/apis/employee.api"
import { useCreateLeaveRequestMutation } from "@/store/apis/leave-request.api"
import { useGetLeaveTypesQuery } from "@/store/apis/leave-type.api"

import {
  leaveRequestFormSchema,
  type LeaveRequestFormValues,
} from "./LeaveRequestForm.schema"
import type { LeaveRequestSheetMode } from "./request.types"

type LeaveRequestFormSheetProps = {
  mode: LeaveRequestSheetMode | null
  onClose: () => void
  isHr: boolean
  selfEmployeeId: number | null
}

const defaultValues = (
  isHr: boolean,
  selfEmployeeId: number | null
): LeaveRequestFormValues => ({
  employeeId: isHr ? undefined : (selfEmployeeId ?? undefined),
  leaveTypeId: 0,
  startDate: "",
  endDate: "",
  halfDay: false,
  reason: "",
})

export const LeaveRequestFormSheet = ({
  mode,
  onClose,
  isHr,
  selfEmployeeId,
}: LeaveRequestFormSheetProps) => {
  const { data: employeesPage } = useGetEmployeesPaginatedQuery(
    { page: 1, limit: 200, status: "ACTIVE" },
    { skip: !isHr }
  )
  const { data: leaveTypes } = useGetLeaveTypesQuery()
  const [create, { isLoading: isSaving }] = useCreateLeaveRequestMutation()

  const employeeOptions = useMemo(
    () =>
      (employeesPage?.data ?? []).map((employee) => ({
        id: employee.id,
        label: `${employee.fullName} (${employee.employeeCode})`,
      })),
    [employeesPage]
  )

  const leaveTypeOptions = useMemo(
    () =>
      (leaveTypes ?? [])
        .filter((type) => type.isActive)
        .map((type) => ({
          id: type.id,
          label: `${type.code} — ${type.name}`,
        })),
    [leaveTypes]
  )

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<LeaveRequestFormValues>({
    resolver: zodResolver(leaveRequestFormSchema),
    defaultValues: defaultValues(isHr, selfEmployeeId),
  })

  const halfDay = useWatch({ control, name: "halfDay", defaultValue: false })
  const startDate = useWatch({ control, name: "startDate", defaultValue: "" })
  const employeeId = useWatch({ control, name: "employeeId" })
  const leaveTypeId = useWatch({ control, name: "leaveTypeId", defaultValue: 0 })

  useEffect(() => {
    if (mode === null) {
      return
    }
    reset(defaultValues(isHr, selfEmployeeId))
  }, [mode, reset, isHr, selfEmployeeId])

  useEffect(() => {
    if (halfDay && startDate) {
      setValue("endDate", startDate, { shouldValidate: true })
    }
  }, [halfDay, startDate, setValue])

  const handleCancel = () => {
    reset(defaultValues(isHr, selfEmployeeId))
    onClose()
  }

  const handleEmployeeChange = (option: { id: number; label: string }) => {
    setValue("employeeId", option.id, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const handleLeaveTypeChange = (option: { id: number; label: string }) => {
    setValue("leaveTypeId", option.id, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const handleHalfDayChange = (checked: boolean) => {
    setValue("halfDay", checked, { shouldValidate: true, shouldDirty: true })
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await create({
        ...(isHr && values.employeeId ? { employeeId: values.employeeId } : {}),
        leaveTypeId: values.leaveTypeId,
        startDate: values.startDate,
        endDate: values.endDate,
        halfDay: values.halfDay,
        reason: values.reason?.trim() || null,
      }).unwrap()
      toast.success("Leave request submitted")
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to submit leave request")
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
          <SheetTitle>Request leave</SheetTitle>
          <SheetDescription>
            Days are counted as inclusive calendar days.
          </SheetDescription>
        </SheetHeader>

        <form
          id="leave-request-form"
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
          noValidate
        >
          {isHr ? (
            <SelectDropdown
              label={
                <>
                  Employee <span className="text-destructive">*</span>
                </>
              }
              options={employeeOptions}
              value={employeeId ?? null}
              onChange={handleEmployeeChange}
              displayKey="label"
              valueKey="id"
              placeholder="Select employee…"
              error={errors.employeeId?.message}
              triggerClassName="h-10 w-full justify-between font-normal"
            />
          ) : null}

          <SelectDropdown
            label={
              <>
                Leave type <span className="text-destructive">*</span>
              </>
            }
            options={leaveTypeOptions}
            value={leaveTypeId || null}
            onChange={handleLeaveTypeChange}
            displayKey="label"
            valueKey="id"
            placeholder="Select type…"
            error={errors.leaveTypeId?.message}
            triggerClassName="h-10 w-full justify-between font-normal"
          />

          <Field data-invalid={Boolean(errors.startDate)}>
            <FieldLabel htmlFor="leave-start">
              Start date <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="leave-start"
              type="date"
              className={cn("h-10", errors.startDate && "border-destructive")}
              aria-invalid={Boolean(errors.startDate)}
              aria-label="Start date"
              {...register("startDate")}
            />
            <FieldError errors={[errors.startDate]} />
          </Field>

          <Field data-invalid={Boolean(errors.endDate)}>
            <FieldLabel htmlFor="leave-end">
              End date <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="leave-end"
              type="date"
              disabled={halfDay}
              className={cn("h-10", errors.endDate && "border-destructive")}
              aria-invalid={Boolean(errors.endDate)}
              aria-label="End date"
              {...register("endDate")}
            />
            <FieldError errors={[errors.endDate]} />
          </Field>

          <div
            className={cn(
              "flex items-center justify-between gap-4 rounded-lg border border-dashed bg-muted/25 px-4 py-3"
            )}
          >
            <div className="grid min-w-0 gap-0.5">
              <FieldLabel htmlFor="leave-half" className="cursor-pointer">
                Half day
              </FieldLabel>
              <FieldDescription>
                End date will match the start date.
              </FieldDescription>
            </div>
            <Switch
              id="leave-half"
              checked={halfDay}
              onCheckedChange={handleHalfDayChange}
              disabled={isSaving}
              aria-label="Half day leave"
            />
          </div>

          <Field data-invalid={Boolean(errors.reason)}>
            <FieldLabel htmlFor="leave-reason">
              Reason{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </FieldLabel>
            <textarea
              id="leave-reason"
              rows={4}
              placeholder="Optional note for your manager…"
              aria-label="Leave reason"
              className={cn(
                "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[96px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]",
                errors.reason && "border-destructive"
              )}
              {...register("reason")}
            />
            <FieldError errors={[errors.reason]} />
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
            form="leave-request-form"
            disabled={isSaving}
            aria-busy={isSaving}
          >
            {isSaving ? "Submitting…" : "Submit request"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
