import { Link } from "react-router"

import { CreateEmployeeForm } from "@/components/features/employees"
import { Button } from "@/components/ui/button"

export const CreateEmployeePage = () => {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Add employee</h1>
          <p className="text-muted-foreground text-sm">
            Create a new employee record for this organisation
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link to="/employees">Back to list</Link>
        </Button>
      </div>
      <CreateEmployeeForm />
    </div>
  )
}
