export type EmployeeSortFieldApi =
  | "fullName"
  | "employeeCode"
  | "joinDate"
  | "status"
  | "createdAt"

export type SortOrderApi = "asc" | "desc"

export type EmployeeStatusApi =
  | "ACTIVE"
  | "ON_LEAVE"
  | "SUSPENDED"
  | "RESIGNED"
  | "TERMINATED"
  | "RETIRED"

export type EmploymentTypeApi =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERN"
  | "PROBATION"

export type GenderApi = "MALE" | "FEMALE" | "OTHER"

export interface Employee {
  id: number
  tenantId: number
  userId: number | null
  employeeCode: string
  fullName: string
  fatherName: string | null
  cnic: string | null
  passportNo: string | null
  gender: GenderApi
  dob: string | null
  nationality: string | null
  religion: string | null
  bloodGroup: string | null
  maritalStatus: string | null
  personalEmail: string | null
  workEmail: string | null
  phone: string | null
  currentAddress: string | null
  permanentAddress: string | null
  city: string | null
  province: string | null
  departmentId: number
  designationId: number
  shiftId: number | null
  employmentType: EmploymentTypeApi
  status: EmployeeStatusApi
  joinDate: string
  confirmDate: string | null
  resignDate: string | null
  lastWorkingDay: string | null
  exitReason: string | null
  basicSalary: number
  currency: string
  bankName: string | null
  bankBranch: string | null
  accountNo: string | null
  iban: string | null
  ntn: string | null
  taxExempt: boolean
  eobRegNo: string | null
  avatarUrl: string | null
  createdAt: string
  updatedAt: string
  department: { id: number; name: string }
  designation: { id: number; title: string }
  shift: { id: number; name: string } | null
  user: { id: number; email: string; fullName: string } | null
}

export interface EmployeesListMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface PaginatedEmployeesResponse {
  data: Employee[]
  meta: EmployeesListMeta
}

export interface EmployeesListQuery {
  page?: number
  limit?: number
  order?: SortOrderApi
  sortBy?: EmployeeSortFieldApi
  search?: string
  departmentId?: number
  designationId?: number
  status?: EmployeeStatusApi
  employmentType?: EmploymentTypeApi
}

export interface CreateEmployeePayload {
  employeeCode: string
  fullName: string
  gender: GenderApi
  fatherName?: string | null
  cnic?: string | null
  passportNo?: string | null
  dob?: string | null
  nationality?: string | null
  personalEmail?: string | null
  workEmail?: string | null
  phone?: string | null
  currentAddress?: string | null
  permanentAddress?: string | null
  city?: string | null
  province?: string | null
  departmentId: number
  designationId: number
  shiftId?: number | null
  employmentType?: EmploymentTypeApi
  status?: EmployeeStatusApi
  joinDate: string
  basicSalary?: number
  currency?: string
  bankName?: string | null
  bankBranch?: string | null
  accountNo?: string | null
  iban?: string | null
  ntn?: string | null
  taxExempt?: boolean
  eobRegNo?: string | null
}
