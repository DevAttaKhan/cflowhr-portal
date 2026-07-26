import { MapPinIcon } from "lucide-react"

import { When } from "@/components/common"
import type { MeWorkLocation } from "@/types/attendance.interface"

type AssignedLocationsListProps = {
  locations: MeWorkLocation[]
}

export const AssignedLocationsList = ({
  locations,
}: AssignedLocationsListProps) => {
  if (locations.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No work locations assigned. Contact HR if you need to punch in.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {locations.map((location) => (
        <li
          key={location.id}
          className="border-border flex items-start gap-3 rounded-lg border px-3 py-2"
        >
          <MapPinIcon
            className="text-muted-foreground mt-0.5 size-4 shrink-0"
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">{location.name}</span>
              <When condition={location.isPrimary}>
                <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                  Primary
                </span>
              </When>
            </div>
            <When condition={Boolean(location.address)}>
              <p className="text-muted-foreground text-xs">{location.address}</p>
            </When>
            <p className="text-muted-foreground text-xs">
              Radius {location.radiusMeters}m ·{" "}
              {location.violationAction === "BLOCK"
                ? "Must be on site"
                : location.violationAction === "WARN"
                  ? "Warn if off site"
                  : "Flag if off site"}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
