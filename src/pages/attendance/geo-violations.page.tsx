import { useAbility } from "@casl/react"
import { format, startOfMonth } from "date-fns"
import { useCallback, useMemo, useState } from "react"

import { PageFallback } from "@/components/common"
import {
  GeoViolationsFilters,
  GeoViolationsTableView,
  ReviewGeoViolationSheet,
} from "@/components/features/attendance/violations"
import type { GeoReviewedFilterId } from "@/components/features/attendance/violations/geo-violation.options"
import type { AppAbility } from "@/lib/casl/ability"
import { useGetGeoViolationsQuery } from "@/store/apis/geo-violation.api"
import type { LocationVerificationStatus } from "@/types/attendance.interface"
import type { GeoViolation } from "@/types/geo-violation.interface"

export const GeoViolationsPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "geo_violation")

  const [from, setFrom] = useState(
    format(startOfMonth(new Date()), "yyyy-MM-dd")
  )
  const [to, setTo] = useState(format(new Date(), "yyyy-MM-dd"))
  const [reviewedFilter, setReviewedFilter] =
    useState<GeoReviewedFilterId>("all")
  const [violationType, setViolationType] = useState<
    LocationVerificationStatus | ""
  >("")
  const [globalFilter, setGlobalFilter] = useState("")
  const [reviewTarget, setReviewTarget] = useState<GeoViolation | null>(null)

  const query = useMemo(() => {
    return {
      from,
      to,
      ...(reviewedFilter === "open" ? { isReviewed: false } : {}),
      ...(reviewedFilter === "done" ? { isReviewed: true } : {}),
      ...(violationType ? { violationType } : {}),
    }
  }, [from, to, reviewedFilter, violationType])

  const { data, isLoading, isError, refetch } = useGetGeoViolationsQuery(query)

  const rows = useMemo(() => {
    const list = data ?? []
    if (reviewedFilter === "open") {
      return list.filter((row) => !row.isReviewed)
    }
    if (reviewedFilter === "done") {
      return list.filter((row) => row.isReviewed)
    }
    return list
  }, [data, reviewedFilter])

  const handleReview = useCallback((violation: GeoViolation) => {
    setReviewTarget(violation)
  }, [])

  const handleCloseReviewSheet = useCallback(() => {
    setReviewTarget(null)
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Geo violations
        </h1>
        <p className="text-muted-foreground text-sm">
          Location anomalies from employee punches with search and filters
        </p>
      </div>

      <GeoViolationsFilters
        globalFilter={globalFilter}
        onGlobalFilterChange={setGlobalFilter}
        from={from}
        onFromChange={setFrom}
        to={to}
        onToChange={setTo}
        reviewedFilter={reviewedFilter}
        onReviewedFilterChange={setReviewedFilter}
        violationType={violationType}
        onViolationTypeChange={setViolationType}
      />

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <GeoViolationsTableView
          data={rows}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onReview={handleReview}
          canUpdate={canUpdate}
        />
      </PageFallback>

      <ReviewGeoViolationSheet
        violation={reviewTarget}
        onClose={handleCloseReviewSheet}
      />
    </div>
  )
}
