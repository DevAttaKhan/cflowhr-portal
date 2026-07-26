import { useAbility } from "@casl/react"
import { useCallback, useMemo, useState } from "react"

import { PageFallback } from "@/components/common"
import {
  GeoViolationsTableView,
  ReviewGeoViolationSheet,
} from "@/components/features/attendance/violations"
import type { AppAbility } from "@/lib/casl/ability"
import { useGetGeoViolationsQuery } from "@/store/apis/geo-violation.api"
import type { GeoViolation } from "@/types/geo-violation.interface"

export const GeoViolationsPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "geo_violation")
  const [reviewedFilter, setReviewedFilter] = useState<"all" | "open" | "done">(
    "open"
  )
  const [globalFilter, setGlobalFilter] = useState("")
  const [reviewTarget, setReviewTarget] = useState<GeoViolation | null>(null)

  const query = useMemo(() => {
    if (reviewedFilter === "open") {
      return { isReviewed: false }
    }
    if (reviewedFilter === "done") {
      return { isReviewed: true }
    }
    return undefined
  }, [reviewedFilter])

  const { data, isLoading, isError, refetch } = useGetGeoViolationsQuery(query)

  const handleReview = useCallback((violation: GeoViolation) => {
    setReviewTarget(violation)
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Geo violations
          </h1>
          <p className="text-muted-foreground text-sm">
            Location anomalies from employee punches.
          </p>
        </div>
        <select
          className="border-input bg-background h-9 rounded-md border px-3 text-sm"
          value={reviewedFilter}
          onChange={(event) =>
            setReviewedFilter(event.target.value as "all" | "open" | "done")
          }
          aria-label="Filter by review status"
        >
          <option value="open">Unreviewed</option>
          <option value="done">Reviewed</option>
          <option value="all">All</option>
        </select>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <GeoViolationsTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onReview={handleReview}
          canUpdate={canUpdate}
        />
      </PageFallback>

      <ReviewGeoViolationSheet
        violation={reviewTarget}
        onClose={() => setReviewTarget(null)}
      />
    </div>
  )
}
