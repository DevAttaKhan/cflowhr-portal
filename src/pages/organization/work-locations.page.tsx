import { useAbility } from "@casl/react"
import { PlusIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { Link } from "react-router"
import { toast } from "sonner"

import { Can, PageFallback, WarningModal } from "@/components/common"
import { SelectDropdown } from "@/components/common/SelectDropdown"
import { WorkLocationsTableView } from "@/components/features/work-locations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AppAbility } from "@/lib/casl/ability"
import {
  useDeleteWorkLocationMutation,
  useGetWorkLocationsQuery,
} from "@/store/apis/work-location.api"
import type { WorkLocation } from "@/types/work-location.interface"

type ActiveFilterOption = { id: "" | "true" | "false"; label: string }

const ACTIVE_FILTER_OPTIONS: ActiveFilterOption[] = [
  { id: "", label: "All locations" },
  { id: "true", label: "Active only" },
  { id: "false", label: "Inactive only" },
]

const filterRows = (
  rows: WorkLocation[],
  searchRaw: string,
  activeFilter: "" | "true" | "false",
): WorkLocation[] => {
  let next = rows
  if (activeFilter === "true") {
    next = next.filter((r) => r.isActive)
  } else if (activeFilter === "false") {
    next = next.filter((r) => !r.isActive)
  }
  const q = searchRaw.trim().toLowerCase()
  if (!q) {
    return next
  }
  return next.filter((row) => {
    const name = row.name.toLowerCase()
    const addr = row.address?.toLowerCase() ?? ""
    const ssid = row.wifiSsid?.toLowerCase() ?? ""
    const bssid = row.wifiBssid?.toLowerCase() ?? ""
    return (
      name.includes(q) ||
      addr.includes(q) ||
      ssid.includes(q) ||
      bssid.includes(q)
    )
  })
}

export const WorkLocationsPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "work_location")
  const canDelete = ability.can("delete", "work_location")

  const [searchInput, setSearchInput] = useState("")
  const [activeFilter, setActiveFilter] = useState<"" | "true" | "false">("")
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number
    name: string
  } | null>(null)

  const [deleteLocation, { isLoading: isDeleting }] =
    useDeleteWorkLocationMutation()

  const { data: allRows = [], isLoading, isFetching, isError, refetch } =
    useGetWorkLocationsQuery()

  const filteredRows = useMemo(
    () => filterRows(allRows, searchInput, activeFilter),
    [allRows, searchInput, activeFilter],
  )

  const handleRequestDelete = useCallback((id: number, name: string) => {
    setDeleteTarget({ id, name })
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) {
      return
    }
    try {
      await deleteLocation(deleteTarget.id).unwrap()
      toast.success(`“${deleteTarget.name}” deleted`)
    } catch {
      toast.error("Failed to delete work location")
    } finally {
      setDeleteTarget(null)
    }
  }

  const hasActiveFilters =
    searchInput.trim() !== "" || activeFilter !== ""

  const handleClearFilters = () => {
    setSearchInput("")
    setActiveFilter("")
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Work locations
          </h1>
          <p className="text-muted-foreground text-sm">
            Geo-fenced sites for attendance. Search, sort, and paginate in the
            browser; open a row to edit on the map.
          </p>
        </div>
        <Can I="create" a="work_location">
          <Button type="button" asChild>
            <Link to="/work-locations/new">
              <PlusIcon className="size-4" aria-hidden />
              Add location
            </Link>
          </Button>
        </Can>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,16rem)_auto] sm:items-end">
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="wl-search">Search</Label>
          <Input
            id="wl-search"
            type="search"
            placeholder="Name, address, Wi‑Fi name…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            autoComplete="off"
            aria-label="Search work locations"
            className="w-full min-w-0 max-w-lg"
          />
        </div>
        <div className="min-w-0 w-full">
          <SelectDropdown<ActiveFilterOption>
            label="Status"
            placeholder="Status…"
            options={ACTIVE_FILTER_OPTIONS}
            value={activeFilter}
            onChange={(opt) => {
              setActiveFilter(opt.id)
            }}
            displayKey="label"
            valueKey="id"
            className="w-full"
            triggerClassName="h-10 w-full justify-between font-normal"
            searchable={false}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full shrink-0 sm:w-auto sm:justify-self-start"
          disabled={!hasActiveFilters}
          onClick={handleClearFilters}
          aria-label="Clear filters"
        >
          Clear filters
        </Button>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <WorkLocationsTableView
          data={filteredRows}
          isLoading={isFetching}
          onRequestDelete={handleRequestDelete}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </PageFallback>

      <WarningModal
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null)
          }
        }}
        title="Delete work location?"
        description={
          deleteTarget
            ? `“${deleteTarget.name}” will be removed. Employees linked only through this site may need reassignment.`
            : undefined
        }
        confirmLabel="Delete"
        confirmVariant="destructive"
        tone="danger"
        isConfirming={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
