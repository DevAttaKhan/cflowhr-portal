import type { Employee } from "@/types/employee.interface"

import { CreateEmployeeForm } from "./CreateEmployeeForm"

type EditEmployeeFormProps = {
  employee: Employee
}

export const EditEmployeeForm = ({ employee }: EditEmployeeFormProps) => {
  return <CreateEmployeeForm employee={employee} />
}
