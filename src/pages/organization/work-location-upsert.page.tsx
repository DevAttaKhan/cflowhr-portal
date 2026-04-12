import { Link, Navigate, useParams } from "react-router"

import { PageFallback } from "@/components/common"
import { WorkLocationUpsertForm } from "@/components/features/work-locations"
import { Button } from "@/components/ui/button"
import { useGetWorkLocationByIdQuery } from "@/store/apis/work-location.api"

export const WorkLocationUpsertPage = () => {
  const { id } = useParams<{ id?: string }>()
  const isNew = id === undefined
  const workLocationId =
    id != null && id !== "new" ? Number.parseInt(id, 10) : undefined

  if (!isNew && (workLocationId == null || Number.isNaN(workLocationId))) {
    return <Navigate to="/work-locations" replace />
  }

  const { data, isLoading, isError, refetch } = useGetWorkLocationByIdQuery(
    workLocationId!,
    { skip: isNew || workLocationId == null },
  )

  const title = isNew ? "Add work location" : (data?.name ?? "Work location")
  const subtitle = isNew
    ? "Set the pin on the map, radius, and how check-ins behave outside the fence."
    : "Update coordinates, radius, Wi‑Fi fallback, and policies. Changes apply on save."

  return (
    <div className="flex flex-1 flex-col gap-8 p-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
              {subtitle}
            </p>
          </div>
          <Button variant="outline" size="sm" className="shrink-0" asChild>
            <Link to="/work-locations">Back to list</Link>
          </Button>
        </div>

        {isNew ? (
          <WorkLocationUpsertForm
            entity={null}
            isNew
            workLocationId={undefined}
          />
        ) : (
          <PageFallback
            isLoading={isLoading}
            isError={isError}
            onRetry={refetch}
          >
            {data ? (
              <WorkLocationUpsertForm
                entity={data}
                isNew={false}
                workLocationId={workLocationId}
              />
            ) : null}
          </PageFallback>
        )}
      </div>
    </div>
  )
}
