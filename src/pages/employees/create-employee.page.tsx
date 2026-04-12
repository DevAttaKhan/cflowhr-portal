import { Link } from "react-router"

import { CreateEmployeeForm } from "@/components/features/employees"
import { Button } from "@/components/ui/button"

export const CreateEmployeePage = () => {
  return (
    <div className="flex flex-1 flex-col gap-8 p-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Add employee</h1>
            <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
              Create a new employee record. Required fields are marked with an
              asterisk. Use the search fields in each dropdown to find options
              quickly.
            </p>
          </div>
          <Button variant="outline" size="sm" className="shrink-0" asChild>
            <Link to="/employees">Back to list</Link>
          </Button>
        </div>
        <CreateEmployeeForm />
      </div>
    </div>
  )
}
