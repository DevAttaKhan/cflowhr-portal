import { useCallback, useState } from "react"
import { Link, useParams } from "react-router"

import { PageFallback } from "@/components/common"
import { AssignWorkLocationsSheet } from "@/components/features/employees/AssignWorkLocationsSheet"
import { CreateEmployeeAccountSheet } from "@/components/features/employees"
import type { CreateEmployeeAccountMode } from "@/components/features/employees/employee-account.types"
import { EmployeeDetailView } from "@/components/features/employees/employee-detail"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useGetEmployeeByIdQuery } from "@/store/apis/employee.api"
import type { Employee } from "@/types/employee.interface"

const ProfileSkeleton = () => (
  <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
    <div className="flex justify-between">
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-9 w-28" />
    </div>
    <Skeleton className="h-56 w-full rounded-2xl sm:h-48" />
    <Skeleton className="h-96 w-full rounded-2xl" />
  </div>
)

export const EmployeeDetailPage = () => {
  const { id } = useParams()
  const numericId = Number(id)
  const invalidId =
    id === undefined || !Number.isInteger(numericId) || numericId < 1

  const { data, isLoading, isError, isFetching, refetch } =
    useGetEmployeeByIdQuery(numericId, { skip: invalidId })

  const [accountMode, setAccountMode] =
    useState<CreateEmployeeAccountMode>(null)
  const [locationsEmployee, setLocationsEmployee] = useState<Employee | null>(
    null
  )

  const handleCreateAccount = useCallback((employee: Employee) => {
    setAccountMode({
      type: "create-account",
      employee: {
        id: employee.id,
        fullName: employee.fullName,
        workEmail: employee.workEmail,
        personalEmail: employee.personalEmail,
        phone: employee.phone,
      },
    })
  }, [])

  const handleCloseAccountSheet = useCallback(() => {
    setAccountMode(null)
  }, [])

  const handleAssignWorkLocations = useCallback((employee: Employee) => {
    setLocationsEmployee(employee)
  }, [])

  const handleCloseLocationsSheet = useCallback(() => {
    setLocationsEmployee(null)
  }, [])

  if (invalidId) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-muted-foreground text-sm">
          This employee link is invalid.
        </p>
        <Button variant="outline" asChild>
          <Link to="/employees">Back to employees</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col p-6">
      <PageFallback
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        loadingFallback={<ProfileSkeleton />}
        errorMessage="We couldn’t load this employee. They may have been removed or you may not have access."
      >
        {data ? (
          <div
            className={
              isFetching && !isLoading ? "opacity-70 transition-opacity" : ""
            }
          >
            <EmployeeDetailView
              employee={data}
              onCreateAccount={handleCreateAccount}
              onAssignWorkLocations={handleAssignWorkLocations}
            />
          </div>
        ) : null}
      </PageFallback>

      <CreateEmployeeAccountSheet
        mode={accountMode}
        onClose={handleCloseAccountSheet}
      />

      <AssignWorkLocationsSheet
        employeeId={locationsEmployee?.id ?? null}
        employeeName={locationsEmployee?.fullName}
        open={locationsEmployee !== null}
        onClose={handleCloseLocationsSheet}
      />
    </div>
  )
}
