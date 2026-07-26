export type CreateEmployeeAccountMode = {
  type: "create-account"
  employee: {
    id: number
    fullName: string
    workEmail: string | null
    personalEmail: string | null
    phone: string | null
  }
} | null
