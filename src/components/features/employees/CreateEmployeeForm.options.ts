/** Options for `SelectDropdown` (valueKey: `value`, displayKey: `label`). */

export const GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
] as const satisfies ReadonlyArray<{ value: string; label: string }>

export const EMPLOYMENT_TYPE_OPTIONS = [
  { value: "FULL_TIME", label: "Full time" },
  { value: "PART_TIME", label: "Part time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "INTERN", label: "Intern" },
  { value: "PROBATION", label: "Probation" },
] as const satisfies ReadonlyArray<{ value: string; label: string }>

export const EMPLOYEE_STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "ON_LEAVE", label: "On leave" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "RESIGNED", label: "Resigned" },
  { value: "TERMINATED", label: "Terminated" },
  { value: "RETIRED", label: "Retired" },
] as const satisfies ReadonlyArray<{ value: string; label: string }>

export type GenderOption = (typeof GENDER_OPTIONS)[number]
export type EmploymentTypeOption = (typeof EMPLOYMENT_TYPE_OPTIONS)[number]
export type EmployeeStatusOption = (typeof EMPLOYEE_STATUS_OPTIONS)[number]
