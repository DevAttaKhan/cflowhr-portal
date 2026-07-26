import { MapPinIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { PageFallback, When } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { extractErrorMessage } from "@/lib/error"
import {
  useGetEmployeeWorkLocationsQuery,
  useSetEmployeeWorkLocationsMutation,
} from "@/store/apis/employee.api"
import { useGetWorkLocationsQuery } from "@/store/apis/work-location.api"

type AssignWorkLocationsSheetProps = {
  employeeId: number | null
  employeeName?: string
  open: boolean
  onClose: () => void
}

export const AssignWorkLocationsSheet = ({
  employeeId,
  employeeName,
  open,
  onClose,
}: AssignWorkLocationsSheetProps) => {
  const skip = !open || employeeId == null
  const {
    data: assigned,
    isLoading: assignedLoading,
    isError: assignedError,
    refetch: refetchAssigned,
  } = useGetEmployeeWorkLocationsQuery(employeeId ?? 0, { skip })
  const {
    data: allLocations,
    isLoading: locationsLoading,
    isError: locationsError,
    refetch: refetchLocations,
  } = useGetWorkLocationsQuery(undefined, { skip: !open })
  const [setLocations, { isLoading: isSaving }] =
    useSetEmployeeWorkLocationsMutation()

  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [primaryId, setPrimaryId] = useState<number | null>(null)

  useEffect(() => {
    if (!open || !assigned) {
      return
    }
    setSelectedIds(assigned.map((row) => row.workLocationId))
    const primary = assigned.find((row) => row.isPrimary)
    setPrimaryId(primary?.workLocationId ?? assigned[0]?.workLocationId ?? null)
  }, [open, assigned])

  const activeLocations = useMemo(
    () => (allLocations ?? []).filter((location) => location.isActive),
    [allLocations]
  )

  const handleToggle = (id: number, checked: boolean) => {
    setSelectedIds((prev) => {
      if (checked) {
        return prev.includes(id) ? prev : [...prev, id]
      }
      return prev.filter((value) => value !== id)
    })
    if (!checked && primaryId === id) {
      setPrimaryId(null)
    }
    if (checked && primaryId == null) {
      setPrimaryId(id)
    }
  }

  const handleSave = async () => {
    if (employeeId == null) {
      return
    }
    if (selectedIds.length > 0 && primaryId == null) {
      toast.error("Select a primary work location")
      return
    }
    if (selectedIds.length > 0 && !selectedIds.includes(primaryId!)) {
      toast.error("Primary location must be one of the selected locations")
      return
    }
    try {
      await setLocations({
        id: employeeId,
        body: {
          locations: selectedIds.map((workLocationId) => ({
            workLocationId,
            isPrimary: workLocationId === primaryId,
          })),
        },
      }).unwrap()
      toast.success("Work locations updated")
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to save work locations")
    }
  }

  const isLoading = assignedLoading || locationsLoading
  const isError = assignedError || locationsError

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Assign work locations</SheetTitle>
          <SheetDescription>
            {employeeName
              ? `Choose locations ${employeeName} can punch from.`
              : "Choose locations this employee can punch from."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-1 py-2">
          <PageFallback
            isLoading={isLoading}
            isError={isError}
            onRetry={() => {
              void refetchAssigned()
              void refetchLocations()
            }}
          >
            <When condition={activeLocations.length === 0}>
              <p className="text-muted-foreground text-sm">
                No active work locations available.
              </p>
            </When>
            <ul className="flex flex-col gap-3">
              {activeLocations.map((location) => {
                const checked = selectedIds.includes(location.id)
                return (
                  <li
                    key={location.id}
                    className="border-border flex items-start gap-3 rounded-lg border px-3 py-2"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(value) =>
                        handleToggle(location.id, value === true)
                      }
                      aria-label={`Assign ${location.name}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <MapPinIcon
                          className="text-muted-foreground size-3.5 shrink-0"
                          aria-hidden
                        />
                        <span className="text-sm font-medium">
                          {location.name}
                        </span>
                      </div>
                      <When condition={checked}>
                        <label className="mt-2 flex items-center gap-2 text-xs">
                          <input
                            type="radio"
                            name="primary-work-location"
                            checked={primaryId === location.id}
                            onChange={() => setPrimaryId(location.id)}
                            aria-label={`Make ${location.name} primary`}
                          />
                          Primary
                        </label>
                      </When>
                    </div>
                  </li>
                )
              })}
            </ul>
          </PageFallback>
        </div>

        <SheetFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isSaving || isLoading}
            onClick={() => void handleSave()}
            aria-busy={isSaving}
          >
            {isSaving ? "Saving…" : "Save"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
