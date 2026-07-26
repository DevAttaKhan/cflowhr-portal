import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common/SelectDropdown"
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
import { useGetEmployeesPaginatedQuery } from "@/store/apis/employee.api"
import {
  useUpdateLeaveAllocationMutation,
  useUpsertLeaveAllocationMutation,
} from "@/store/apis/leave-allocation.api"
import { useGetLeaveTypesQuery } from "@/store/apis/leave-type.api"

import {
  leaveAllocationFormSchema,
  type LeaveAllocationFormValues,
} from "./LeaveAllocationForm.schema"
import type { LeaveAllocationSheetMode } from "./allocation.types"

type LeaveAllocationFormSheetProps = {
  mode: LeaveAllocationSheetMode | null
  onClose: () => void
  defaultYear: number
}

export const LeaveAllocationFormSheet = ({
  mode,
  onClose,
  defaultYear,
}: LeaveAllocationFormSheetProps) => {
  const isEdit = mode?.type === "edit"
  const isPrefillCreate = mode?.type === "create" && mode.employeeId != null
  const allocation = isEdit ? mode.allocation : null

  const { data: employeesPage } = useGetEmployeesPaginatedQuery({
    page: 1,
    limit: 200,
  })
  const { data: leaveTypes } = useGetLeaveTypesQuery()
  const [upsert, { isLoading: isCreating }] = useUpsertLeaveAllocationMutation()
  const [update, { isLoading: isUpdating }] = useUpdateLeaveAllocationMutation()
  const isSaving = isCreating || isUpdating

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
        .filter((type) => type.isActive || isEdit)
        .map((type) => ({
          id: type.id,
          label: `${type.code} — ${type.name}`,
        })),
    [leaveTypes, isEdit]
  )

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeaveAllocationFormValues>({
    resolver: zodResolver(leaveAllocationFormSchema),
    defaultValues: {
      employeeId: 0,
      leaveTypeId: 0,
      year: defaultYear,
      totalDays: 0,
      carriedDays: 0,
    },
  })

  useEffect(() => {
    if (mode === null) {
      return
    }
    if (mode.type === "edit") {
      reset({
        employeeId: mode.allocation.employeeId,
        leaveTypeId: mode.allocation.leaveTypeId,
        year: mode.allocation.year,
        totalDays: mode.allocation.totalDays,
        carriedDays: mode.allocation.carriedDays,
      })
      return
    }
    reset({
      employeeId: mode.employeeId ?? 0,
      leaveTypeId: mode.leaveTypeId ?? 0,
      year: defaultYear,
      totalDays: mode.defaultDays ?? 0,
      carriedDays: 0,
    })
  }, [mode, reset, defaultYear])

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (isEdit && allocation) {
        await update({
          id: allocation.id,
          body: {
            totalDays: values.totalDays,
            carriedDays: values.carriedDays,
          },
        }).unwrap()
        toast.success("Allocation updated")
      } else {
        await upsert(values).unwrap()
        toast.success("Allocation saved")
      }
      onClose()
    } catch {
      toast.error(
        isEdit ? "Failed to update allocation" : "Failed to save allocation"
      )
    }
  })

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {isEdit ? "Edit allocation" : "Allocate leave"}
          </SheetTitle>
          <SheetDescription>
            Set total and carried days for an employee and leave type.
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4"
          onSubmit={onSubmit}
          noValidate
        >
          <Controller
            control={control}
            name="employeeId"
            render={({ field }) => (
              <SelectDropdown
                label="Employee"
                options={employeeOptions}
                value={field.value || null}
                onChange={(option) => field.onChange(option.id)}
                displayKey="label"
                valueKey="id"
                placeholder="Select employee…"
                disabled={isEdit || isPrefillCreate}
                error={errors.employeeId?.message}
              />
            )}
          />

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
                disabled={isEdit || isPrefillCreate}
                error={errors.leaveTypeId?.message}
              />
            )}
          />

          <Field>
            <FieldLabel htmlFor="allocation-year">Year</FieldLabel>
            <Input
              id="allocation-year"
              type="number"
              disabled={isEdit}
              aria-label="Allocation year"
              {...register("year", { valueAsNumber: true })}
            />
            <FieldError>{errors.year?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="allocation-total">Total days</FieldLabel>
            <Input
              id="allocation-total"
              type="number"
              step="0.5"
              min={0}
              aria-label="Total days"
              {...register("totalDays", { valueAsNumber: true })}
            />
            <FieldError>{errors.totalDays?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="allocation-carried">Carried days</FieldLabel>
            <Input
              id="allocation-carried"
              type="number"
              step="0.5"
              min={0}
              aria-label="Carried days"
              {...register("carriedDays", { valueAsNumber: true })}
            />
            <FieldError>{errors.carriedDays?.message}</FieldError>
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
              {isSaving ? "Saving…" : "Save"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
