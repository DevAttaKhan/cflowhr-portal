import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { CircularLoader } from "@/components/common"
import { SelectDropdown } from "@/components/common/SelectDropdown"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { extractErrorMessage } from "@/lib/error"
import { cn } from "@/lib/utils"
import {
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
} from "@/store/apis/employee.api"
import type { Employee } from "@/types/employee.interface"
import { useGetDepartmentsQuery } from "@/store/apis/department.api"
import { useGetDesignationsQuery } from "@/store/apis/designation.api"
import { useGetShiftsQuery } from "@/store/apis/shift.api"
import type { Department } from "@/types/department.interface"
import type { Designation } from "@/types/designation.interface"
import type { ShiftTemplate } from "@/types/shift.interface"

import {
  EMPLOYEE_STATUS_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
} from "./CreateEmployeeForm.options"
import {
  createEmployeeFormSchema,
  type CreateEmployeeFormValues,
} from "./CreateEmployeeForm.schema"
import { employeeToFormValues } from "./employee-form-values"

const emptyToUndef = (s?: string) => {
  const t = s?.trim()
  return t ? t : undefined
}

const defaultForm: CreateEmployeeFormValues = {
  employeeCode: "",
  fullName: "",
  gender: "MALE",
  fatherName: "",
  cnic: "",
  personalEmail: "",
  workEmail: "",
  phone: "",
  currentAddress: "",
  city: "",
  province: "",
  nationality: "",
  dob: "",
  departmentId: 0,
  designationId: 0,
  shiftId: 0,
  employmentType: "FULL_TIME",
  status: "ACTIVE",
  joinDate: "",
  basicSalary: 0,
  currency: "PKR",
  bankName: "",
  accountNo: "",
  iban: "",
}

const dropdownTrigger =
  "h-10 w-full justify-between border-input font-normal shadow-xs"

type CreateEmployeeFormProps = {
  employee?: Employee
}

export const CreateEmployeeForm = ({ employee }: CreateEmployeeFormProps = {}) => {
  const navigate = useNavigate()
  const isEdit = Boolean(employee?.id)
  const { data: departments } = useGetDepartmentsQuery()
  const { data: designations } = useGetDesignationsQuery()
  const { data: shifts } = useGetShiftsQuery()
  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation()
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation()
  const isLoading = isCreating || isUpdating

  const activeDepartments = useMemo(
    () => (departments ?? []).filter((d) => d.isActive),
    [departments],
  )

  const shiftOptions = useMemo(() => {
    const base: Pick<ShiftTemplate, "id" | "name">[] = [
      { id: 0, name: "No shift" },
    ]
    const active = (shifts ?? []).filter((s) => s.isActive)
    return [...base, ...active.map((s) => ({ id: s.id, name: s.name }))]
  }, [shifts])

  const genderOptions = useMemo(() => [...GENDER_OPTIONS], [])
  const employmentOptions = useMemo(() => [...EMPLOYMENT_TYPE_OPTIONS], [])
  const statusOptions = useMemo(() => [...EMPLOYEE_STATUS_OPTIONS], [])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateEmployeeFormValues>({
    resolver: zodResolver(createEmployeeFormSchema),
    defaultValues: defaultForm,
  })

  useEffect(() => {
    if (!employee) {
      return
    }
    reset(employeeToFormValues(employee))
  }, [employee, reset])

  const departmentId = watch("departmentId")
  const designationId = watch("designationId")
  const shiftId = watch("shiftId")
  const gender = watch("gender")
  const employmentType = watch("employmentType")
  const status = watch("status")

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      employeeCode: values.employeeCode.trim(),
      fullName: values.fullName.trim(),
      gender: values.gender,
      fatherName: emptyToUndef(values.fatherName),
      cnic: emptyToUndef(values.cnic),
      personalEmail: emptyToUndef(values.personalEmail),
      workEmail: emptyToUndef(values.workEmail),
      phone: emptyToUndef(values.phone),
      currentAddress: emptyToUndef(values.currentAddress),
      city: emptyToUndef(values.city),
      province: emptyToUndef(values.province),
      nationality: emptyToUndef(values.nationality),
      dob: emptyToUndef(values.dob),
      departmentId: values.departmentId,
      designationId: values.designationId,
      shiftId: values.shiftId > 0 ? values.shiftId : undefined,
      employmentType: values.employmentType,
      status: values.status,
      joinDate: values.joinDate,
      basicSalary: values.basicSalary,
      currency: (values.currency ?? "").trim() || "PKR",
      bankName: emptyToUndef(values.bankName),
      accountNo: emptyToUndef(values.accountNo),
      iban: emptyToUndef(values.iban),
    }

    try {
      if (isEdit && employee) {
        await updateEmployee({ id: employee.id, body: payload }).unwrap()
        toast.success("Employee updated")
        navigate(`/employees/${employee.id}`, { replace: true })
        return
      }
      const created = await createEmployee(payload).unwrap()
      toast.success("Employee created")
      navigate(`/employees/${created.id}`, { replace: true })
    } catch (err) {
      toast.error(
        extractErrorMessage(err) ??
          (isEdit ? "Failed to update employee" : "Failed to create employee"),
      )
    }
  })

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-full flex-col gap-6"
      noValidate
    >
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Identity & contact</CardTitle>
          <CardDescription>
            Legal name, demographics, and how to reach this person.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="emp-code">
                Employee code <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="emp-code"
                disabled={isLoading}
                {...register("employeeCode")}
                className={cn(errors.employeeCode && "border-destructive")}
                aria-invalid={!!errors.employeeCode}
              />
              <FieldError errors={[errors.employeeCode]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="emp-name">
                Full name <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="emp-name"
                disabled={isLoading}
                {...register("fullName")}
                className={cn(errors.fullName && "border-destructive")}
                aria-invalid={!!errors.fullName}
              />
              <FieldError errors={[errors.fullName]} />
            </Field>
            <Field className="sm:col-span-2 xl:col-span-1">
              <FieldLabel htmlFor="emp-father">Father name</FieldLabel>
              <Input
                id="emp-father"
                disabled={isLoading}
                {...register("fatherName")}
                placeholder="Optional"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SelectDropdown
              label="Gender"
              placeholder="Select gender…"
              options={genderOptions}
              value={gender}
              onChange={(opt) =>
                setValue("gender", opt.value as CreateEmployeeFormValues["gender"], {
                  shouldValidate: true,
                })
              }
              displayKey="label"
              valueKey="value"
              disabled={isLoading}
              error={errors.gender?.message}
              triggerClassName={dropdownTrigger}
            />
            <Field>
              <FieldLabel htmlFor="emp-dob">Date of birth</FieldLabel>
              <Input
                id="emp-dob"
                type="date"
                disabled={isLoading}
                {...register("dob")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="emp-nationality">Nationality</FieldLabel>
              <Input
                id="emp-nationality"
                disabled={isLoading}
                {...register("nationality")}
                placeholder="e.g. Pakistani"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="emp-phone">Phone</FieldLabel>
              <Input
                id="emp-phone"
                type="tel"
                disabled={isLoading}
                {...register("phone")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="emp-cnic">CNIC</FieldLabel>
              <Input id="emp-cnic" disabled={isLoading} {...register("cnic")} />
            </Field>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="emp-pemail">Personal email</FieldLabel>
              <Input
                id="emp-pemail"
                type="email"
                disabled={isLoading}
                {...register("personalEmail")}
                className={cn(errors.personalEmail && "border-destructive")}
                aria-invalid={!!errors.personalEmail}
              />
              <FieldError errors={[errors.personalEmail]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="emp-wemail">Work email</FieldLabel>
              <Input
                id="emp-wemail"
                type="email"
                disabled={isLoading}
                {...register("workEmail")}
                className={cn(errors.workEmail && "border-destructive")}
                aria-invalid={!!errors.workEmail}
              />
              <FieldError errors={[errors.workEmail]} />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="emp-address">Current address</FieldLabel>
            <Input
              id="emp-address"
              disabled={isLoading}
              {...register("currentAddress")}
              placeholder="Street, area"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="emp-city">City</FieldLabel>
              <Input id="emp-city" disabled={isLoading} {...register("city")} />
            </Field>
            <Field>
              <FieldLabel htmlFor="emp-province">Province</FieldLabel>
              <Input
                id="emp-province"
                disabled={isLoading}
                {...register("province")}
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Employment</CardTitle>
          <CardDescription>
            Department, role, schedule, and employment terms.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-3">
            <SelectDropdown<Pick<Department, "id" | "name">>
              label={
                <>
                  Department <span className="text-destructive">*</span>
                </>
              }
              placeholder="Search department…"
              options={activeDepartments}
              value={departmentId > 0 ? departmentId : null}
              onChange={(opt) => {
                setValue("departmentId", opt.id, { shouldValidate: true })
              }}
              displayKey="name"
              valueKey="id"
              disabled={isLoading}
              error={errors.departmentId?.message}
              triggerClassName={dropdownTrigger}
            />
            <SelectDropdown<Pick<Designation, "id" | "title">>
              label={
                <>
                  Designation <span className="text-destructive">*</span>
                </>
              }
              placeholder="Search designation…"
              options={designations ?? []}
              value={designationId > 0 ? designationId : null}
              onChange={(opt) => {
                setValue("designationId", opt.id, { shouldValidate: true })
              }}
              displayKey="title"
              valueKey="id"
              disabled={isLoading}
              error={errors.designationId?.message}
              triggerClassName={dropdownTrigger}
            />
            <SelectDropdown<Pick<ShiftTemplate, "id" | "name">>
              label="Shift"
              placeholder="Search shift…"
              options={shiftOptions}
              value={shiftId}
              onChange={(opt) => {
                setValue("shiftId", opt.id as number, { shouldValidate: true })
              }}
              displayKey="name"
              valueKey="id"
              disabled={isLoading}
              error={errors.shiftId?.message}
              triggerClassName={dropdownTrigger}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="emp-join">
                Join date <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="emp-join"
                type="date"
                disabled={isLoading}
                {...register("joinDate")}
                className={cn(errors.joinDate && "border-destructive")}
                aria-invalid={!!errors.joinDate}
              />
              <FieldError errors={[errors.joinDate]} />
            </Field>
            <SelectDropdown
              label="Employment type"
              placeholder="Select type…"
              options={employmentOptions}
              value={employmentType}
              onChange={(opt) =>
                setValue(
                  "employmentType",
                  opt.value as CreateEmployeeFormValues["employmentType"],
                  { shouldValidate: true },
                )
              }
              displayKey="label"
              valueKey="value"
              disabled={isLoading}
              error={errors.employmentType?.message}
              triggerClassName={dropdownTrigger}
            />
            <SelectDropdown
              label="Status"
              placeholder="Select status…"
              options={statusOptions}
              value={status}
              onChange={(opt) =>
                setValue("status", opt.value as CreateEmployeeFormValues["status"], {
                  shouldValidate: true,
                })
              }
              displayKey="label"
              valueKey="value"
              disabled={isLoading}
              error={errors.status?.message}
              triggerClassName={dropdownTrigger}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Compensation & banking</CardTitle>
          <CardDescription>
            Salary defaults and optional payout details.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="emp-salary">Basic salary</FieldLabel>
              <Input
                id="emp-salary"
                type="number"
                step="0.01"
                min={0}
                disabled={isLoading}
                {...register("basicSalary", { valueAsNumber: true })}
                className={cn(errors.basicSalary && "border-destructive")}
                aria-invalid={!!errors.basicSalary}
              />
              <FieldError errors={[errors.basicSalary]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="emp-currency">Currency</FieldLabel>
              <Input
                id="emp-currency"
                disabled={isLoading}
                {...register("currency")}
                placeholder="PKR"
              />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="emp-bank">Bank name</FieldLabel>
            <Input
              id="emp-bank"
              disabled={isLoading}
              {...register("bankName")}
              placeholder="Optional"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="emp-acct">Account number</FieldLabel>
              <Input
                id="emp-acct"
                disabled={isLoading}
                {...register("accountNo")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="emp-iban">IBAN</FieldLabel>
              <Input id="emp-iban" disabled={isLoading} {...register("iban")} />
            </Field>
          </div>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            asChild={isEdit}
            onClick={isEdit ? undefined : () => navigate("/employees")}
          >
            {isEdit ? (
              <Link to={`/employees/${employee?.id ?? ""}`}>Cancel</Link>
            ) : (
              "Cancel"
            )}
          </Button>
          <Button type="submit" disabled={isLoading} aria-busy={isLoading}>
            {isLoading ? (
              <CircularLoader
                label={isEdit ? "Saving changes" : "Creating employee"}
              />
            ) : isEdit ? (
              "Save changes"
            ) : (
              "Create employee"
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
