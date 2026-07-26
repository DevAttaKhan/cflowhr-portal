import { format, startOfMonth } from "date-fns"

import { SelectDropdown } from "@/components/common/SelectDropdown"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { LocationVerificationStatus } from "@/types/attendance.interface"

import {
  GEO_REVIEWED_FILTER_OPTIONS,
  GEO_VIOLATION_TYPE_FILTER_OPTIONS,
  type GeoReviewedFilterId,
  type GeoReviewedFilterOption,
  type GeoViolationTypeFilterOption,
} from "./geo-violation.options"

type GeoViolationsFiltersProps = {
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  from: string
  onFromChange: (value: string) => void
  to: string
  onToChange: (value: string) => void
  reviewedFilter: GeoReviewedFilterId
  onReviewedFilterChange: (value: GeoReviewedFilterId) => void
  violationType: LocationVerificationStatus | ""
  onViolationTypeChange: (value: LocationVerificationStatus | "") => void
}

const defaultFrom = () => format(startOfMonth(new Date()), "yyyy-MM-dd")
const defaultTo = () => format(new Date(), "yyyy-MM-dd")

export const GeoViolationsFilters = ({
  globalFilter,
  onGlobalFilterChange,
  from,
  onFromChange,
  to,
  onToChange,
  reviewedFilter,
  onReviewedFilterChange,
  violationType,
  onViolationTypeChange,
}: GeoViolationsFiltersProps) => {
  const hasActiveFilters =
    globalFilter.trim() !== "" ||
    reviewedFilter !== "all" ||
    violationType !== "" ||
    from !== defaultFrom() ||
    to !== defaultTo()

  const handleClearAllFilters = () => {
    onFromChange(defaultFrom())
    onToChange(defaultTo())
    onReviewedFilterChange("all")
    onViolationTypeChange("")
    onGlobalFilterChange("")
  }

  const handleReviewedChange = (option: GeoReviewedFilterOption) => {
    onReviewedFilterChange(option.id)
  }

  const handleTypeChange = (option: GeoViolationTypeFilterOption) => {
    onViolationTypeChange(option.id)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Label htmlFor="geo-violations-search">Search</Label>
          <Input
            id="geo-violations-search"
            type="search"
            placeholder="Employee name, code, location…"
            value={globalFilter}
            onChange={(event) => onGlobalFilterChange(event.target.value)}
            autoComplete="off"
            aria-label="Search geo violations"
            className="max-w-2xl"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          className="shrink-0 sm:h-10"
          disabled={!hasActiveFilters}
          onClick={handleClearAllFilters}
          aria-label="Clear all filters"
        >
          Clear all filters
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="geo-violations-from">From</Label>
          <Input
            id="geo-violations-from"
            type="date"
            value={from}
            onChange={(event) => onFromChange(event.target.value)}
            aria-label="From date"
            className="h-10"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="geo-violations-to">To</Label>
          <Input
            id="geo-violations-to"
            type="date"
            value={to}
            onChange={(event) => onToChange(event.target.value)}
            aria-label="To date"
            className="h-10"
          />
        </div>
        <SelectDropdown<GeoReviewedFilterOption>
          label="Review status"
          placeholder="Review status…"
          options={GEO_REVIEWED_FILTER_OPTIONS}
          value={reviewedFilter}
          onChange={handleReviewedChange}
          displayKey="label"
          valueKey="id"
          searchable={false}
          triggerClassName="h-10 w-full justify-between font-normal"
        />
        <SelectDropdown<GeoViolationTypeFilterOption>
          label="Violation type"
          placeholder="Type…"
          options={GEO_VIOLATION_TYPE_FILTER_OPTIONS}
          value={violationType === "" ? "" : violationType}
          onChange={handleTypeChange}
          displayKey="label"
          valueKey="id"
          searchable={false}
          triggerClassName="h-10 w-full justify-between font-normal"
        />
      </div>
    </div>
  )
}
