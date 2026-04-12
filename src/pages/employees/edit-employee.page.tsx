import { Link, useParams } from "react-router"

import { PageFallback } from "@/components/common"
import { EditEmployeeForm } from "@/components/features/employees"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useGetEmployeeByIdQuery } from "@/store/apis/employee.api"

const EditSkeleton = () => (
  <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
    <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-9 w-32" />
    </div>
    <Skeleton className="h-64 w-full rounded-xl" />
    <Skeleton className="h-64 w-full rounded-xl" />
    <Skeleton className="h-48 w-full rounded-xl" />
  </div>
)

export const EditEmployeePage = () => {
  const { id } = useParams()
  const numericId = Number(id)
  const invalidId =
    id === undefined || !Number.isInteger(numericId) || numericId < 1

  const { data, isLoading, isError, isFetching, refetch } =
    useGetEmployeeByIdQuery(numericId, { skip: invalidId })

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
    <div className="flex flex-1 flex-col gap-8 p-6">
      <PageFallback
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        loadingFallback={<EditSkeleton />}
        errorMessage="We couldn’t load this employee for editing. They may have been removed or you may not have access."
      >
        {data ? (
          <div
            className={isFetching && !isLoading ? "opacity-70 transition-opacity" : ""}
          >
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    Edit employee
                  </h1>
                  <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
                    Update {data.fullName}'s record. Changes apply immediately
                    after you save.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="shrink-0" asChild>
                    <Link to={`/employees/${data.id}`}>View profile</Link>
                  </Button>
                  <Button variant="outline" size="sm" className="shrink-0" asChild>
                    <Link to="/employees">Back to list</Link>
                  </Button>
                </div>
              </div>
              <EditEmployeeForm employee={data} />
            </div>
          </div>
        ) : null}
      </PageFallback>
    </div>
  )
}
