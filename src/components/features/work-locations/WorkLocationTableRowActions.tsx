import { MapPinIcon, Trash2Icon } from "lucide-react"
import type { KeyboardEvent, MouseEvent } from "react"
import { Link } from "react-router"

import { When } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type WorkLocationTableRowActionsProps = {
  workLocationId: number
  locationName: string
  onRequestDelete: (id: number, name: string) => void
  canUpdate: boolean
  canDelete: boolean
  className?: string
}

const iconButtonClass =
  "size-9 shrink-0 text-muted-foreground hover:text-foreground"

export const WorkLocationTableRowActions = ({
  workLocationId,
  locationName,
  onRequestDelete,
  canUpdate,
  canDelete,
  className,
}: WorkLocationTableRowActionsProps) => {
  if (!canUpdate && !canDelete) {
    return null
  }

  const detailPath = `/work-locations/${workLocationId}`

  const handleDeleteClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    onRequestDelete(workLocationId, locationName)
  }

  const handleDeleteKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      e.stopPropagation()
      onRequestDelete(workLocationId, locationName)
    }
  }

  return (
    <div
      className={cn("flex items-center justify-end gap-0.5", className)}
      role="group"
      aria-label="Work location actions"
    >
      <When condition={canUpdate}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={iconButtonClass}
              asChild
            >
              <Link to={detailPath} aria-label="Open location">
                <MapPinIcon className="size-4" aria-hidden />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">View / edit</TooltipContent>
        </Tooltip>
      </When>
      <When condition={canDelete}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={iconButtonClass}
              aria-label={`Delete ${locationName}`}
              tabIndex={0}
              onClick={handleDeleteClick}
              onKeyDown={handleDeleteKeyDown}
            >
              <Trash2Icon className="size-4 text-destructive" aria-hidden />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Delete</TooltipContent>
        </Tooltip>
      </When>
    </div>
  )
}
