import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { CircularLoader } from "@/components/common"
import { SelectDropdown } from "@/components/common/SelectDropdown"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { extractErrorMessage } from "@/lib/error"
import { cn } from "@/lib/utils"
import { useCreateEmployeeMutation } from "@/store/apis/employee.api"
import { useGetDepartmentsQuery } from "@/store/apis/department.api"
import { useGetDesignationsQuery } from "@/store/apis/designation.api"
import { useGetShiftsQuery } from "@/store/apis/shift.api"
import type { Department } from "@/types/department.interface"
import type { Designation } from "@/types/designation.interface"
import type { ShiftTemplate } from "@/types/shift.interface"

import {
  createEmployeeFormSchema,
  type CreateEmployeeFormValues,
} from "./CreateEmployeeForm.schema"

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

export const CreateEmployeeForm = () => {
  const navigate = useNavigate()
  const { data: departments } = useGetDepartmentsQuery()
  const { data: designations } = useGetDesignationsQuery()
  const { data: shifts } = useGetShiftsQuery()
  const [createEmployee, { isLoading }] = useCreateEmployeeMutation()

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

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateEmployeeFormValues>({
    resolver: zodResolver(createEmployeeFormSchema),
    defaultValues: defaultForm,
  })

  const departmentId = watch("departmentId")
  const designationId = watch("designationId")
  const shiftId = watch("shiftId")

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
      currency: values.currency.trim() || "PKR",
      bankName: emptyToUndef(values.bankName),
      accountNo: emptyToUndef(values.accountNo),
      iban: emptyToUndef(values.iban),
    }

    try {
      const created = await createEmployee(payload).unwrap()
      toast.success("Employee created")
      navigate(`/employees/${created.id}`, { replace: true })
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to create employee")
    }
  })

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto flex max-w-3xl flex-col gap-8 pb-10"
      noValidate
    >
      <section className="grid gap-4">
        <h2 className="text-lg font-semibold">Identity & contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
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
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="emp-gender">Gender</FieldLabel>
            <select
              id="emp-gender"
              disabled={isLoading}
              className={cn(
                "border-input h-10 w-full rounded-md border bg-transparent px-3 text-sm",
                errors.gender && "border-destructive",
              )}
              {...register("gender")}
              aria-invalid={!!errors.gender}
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
            <FieldError errors={[errors.gender]} />
          </Field>
          <Field>
            <FieldLabel htmlFor="emp-dob">Date of birth</FieldLabel>
            <Input
              id="emp-dob"
              type="date"
              disabled={isLoading}
              {...register("dob")}
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="emp-phone">Phone</FieldLabel>
            <Input id="emp-phone" disabled={isLoading} {...register("phone")} />
          </Field>
          <Field>
            <FieldLabel htmlFor="emp-cnic">CNIC</FieldLabel>
            <Input id="emp-cnic" disabled={isLoading} {...register("cnic")} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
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
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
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
      </section>

      <section className="grid gap-4">
        <h2 className="text-lg font-semibold">Employment</h2>
        <SelectDropdown<Pick<Department, "id" | "name">>
          label="Department"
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
          triggerClassName="h-10 w-full justify-between font-normal"
        />
        <SelectDropdown<Pick<Designation, "id" | "title">>
          label="Designation"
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
          triggerClassName="h-10 w-full justify-between font-normal"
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
          triggerClassName="h-10 w-full justify-between font-normal"
        />
        <div className="grid gap-4 sm:grid-cols-2">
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
          <Field>
            <FieldLabel htmlFor="emp-etype">Employment type</FieldLabel>
            <select
              id="emp-etype"
              disabled={isLoading}
              className="border-input h-10 w-full rounded-md border bg-transparent px-3 text-sm"
              {...register("employmentType")}
            >
              <option value="FULL_TIME">Full time</option>
              <option value="PART_TIME">Part time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERN">Intern</option>
              <option value="PROBATION">Probation</option>
            </select>
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="emp-status">Status</FieldLabel>
          <select
            id="emp-status"
            disabled={isLoading}
            className="border-input h-10 w-full rounded-md border bg-transparent px-3 text-sm"
            {...register("status")}
          >
            <option value="ACTIVE">Active</option>
            <option value="ON_LEAVE">On leave</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="RESIGNED">Resigned</option>
            <option value="TERMINATED">Terminated</option>
            <option value="RETIRED">Retired</option>
          </select>
        </Field>
      </section>

      <section className="grid gap-4">
        <h2 className="text-lg font-semibold">Compensation</h2>
        <div className="grid gap-4 sm:grid-cols-2">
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
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="emp-bank">Bank name</FieldLabel>
          <Input id="emp-bank" disabled={isLoading} {...register("bankName")} />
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
      </section>

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={() => navigate("/employees")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} aria-busy={isLoading}>
          {isLoading ? (
            <CircularLoader label="Creating employee" />
          ) : (
            "Create employee"
          )}
        </Button>
      </div>
    </form>
  )
}
