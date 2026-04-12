import { format, isValid, parseISO } from "date-fns"

import type { Employee } from "@/types/employee.interface"

import type { CreateEmployeeFormValues } from "./CreateEmployeeForm.schema"

const toDateInput = (value: string | null | undefined): string => {
  if (!value) {
    return ""
  }
  try {
    const d = parseISO(value)
    if (!isValid(d)) {
      return ""
    }
    return format(d, "yyyy-MM-dd")
  } catch {
    return ""
  }
}

export const employeeToFormValues = (
  employee: Employee,
): CreateEmployeeFormValues => ({
  employeeCode: employee.employeeCode ?? "",
  fullName: employee.fullName ?? "",
  gender: employee.gender,
  fatherName: employee.fatherName ?? "",
  cnic: employee.cnic ?? "",
  personalEmail: employee.personalEmail ?? "",
  workEmail: employee.workEmail ?? "",
  phone: employee.phone ?? "",
  currentAddress: employee.currentAddress ?? "",
  city: employee.city ?? "",
  province: employee.province ?? "",
  nationality: employee.nationality ?? "",
  dob: toDateInput(employee.dob),
  departmentId: employee.departmentId,
  designationId: employee.designationId,
  shiftId: employee.shiftId ?? 0,
  employmentType: employee.employmentType,
  status: employee.status,
  joinDate: toDateInput(employee.joinDate),
  basicSalary: employee.basicSalary ?? 0,
  currency: employee.currency ?? "PKR",
  bankName: employee.bankName ?? "",
  accountNo: employee.accountNo ?? "",
  iban: employee.iban ?? "",
})
