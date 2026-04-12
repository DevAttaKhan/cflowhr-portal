import { Link, useParams } from "react-router"

import { PageFallback } from "@/components/common"
import { EmployeeDetailView } from "@/components/features/employees/employee-detail"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useGetEmployeeByIdQuery } from "@/store/apis/employee.api"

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
            className={isFetching && !isLoading ? "opacity-70 transition-opacity" : ""}
          >
            <EmployeeDetailView employee={data} />
          </div>
        ) : null}
      </PageFallback>
    </div>
  )
}
