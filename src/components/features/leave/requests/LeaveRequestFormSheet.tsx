import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common/SelectDropdown"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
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
    defaultValues: {
      employeeId: undefined,
      leaveTypeId: 0,
      startDate: "",
      endDate: "",
      halfDay: false,
      reason: "",
    },
  })

  const halfDay = useWatch({ control, name: "halfDay" })
  const startDate = useWatch({ control, name: "startDate" })

  useEffect(() => {
    if (mode === null) {
      return
    }
    reset({
      employeeId: isHr ? undefined : (selfEmployeeId ?? undefined),
      leaveTypeId: 0,
      startDate: "",
      endDate: "",
      halfDay: false,
      reason: "",
    })
  }, [mode, reset, isHr, selfEmployeeId])

  useEffect(() => {
    if (halfDay && startDate) {
      setValue("endDate", startDate)
    }
  }, [halfDay, startDate, setValue])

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
    } catch {
      toast.error("Failed to submit leave request")
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Request leave</SheetTitle>
          <SheetDescription>
            Days are counted as inclusive calendar days.
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4"
          onSubmit={onSubmit}
          noValidate
        >
          {isHr ? (
            <Controller
              control={control}
              name="employeeId"
              render={({ field }) => (
                <SelectDropdown
                  label="Employee"
                  options={employeeOptions}
                  value={field.value ?? null}
                  onChange={(option) => field.onChange(option.id)}
                  displayKey="label"
                  valueKey="id"
                  placeholder="Select employee…"
                  error={errors.employeeId?.message}
                />
              )}
            />
          ) : null}

          <Controller
            control={control}
            name="leaveTypeId"
            render={({ field }) => (
              <SelectDropdown
                label="Leave type"
                options={leaveTypeOptions}
                value={field.value || null}
                onChange={(option) => field.onChange(option.id)}
                displayKey="label"
                valueKey="id"
                placeholder="Select type…"
                error={errors.leaveTypeId?.message}
              />
            )}
          />

          <Field>
            <FieldLabel htmlFor="leave-start">Start date</FieldLabel>
            <Input
              id="leave-start"
              type="date"
              aria-label="Start date"
              {...register("startDate")}
            />
            <FieldError>{errors.startDate?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="leave-end">End date</FieldLabel>
            <Input
              id="leave-end"
              type="date"
              disabled={halfDay}
              aria-label="End date"
              {...register("endDate")}
            />
            <FieldError>{errors.endDate?.message}</FieldError>
          </Field>

          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="leave-half">Half day</FieldLabel>
            <Switch
              id="leave-half"
              checked={halfDay}
              onCheckedChange={(checked) => setValue("halfDay", checked)}
              aria-label="Half day leave"
            />
          </div>

          <Field>
            <FieldLabel htmlFor="leave-reason">Reason</FieldLabel>
            <textarea
              id="leave-reason"
              rows={3}
              aria-label="Leave reason"
              className={cn(
                "border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex min-h-20 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
              )}
              {...register("reason")}
            />
            <FieldError>{errors.reason?.message}</FieldError>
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
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Submitting…" : "Submit"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
