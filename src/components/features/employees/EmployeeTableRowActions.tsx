import { EyeIcon, PencilIcon } from "lucide-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type EmployeeTableRowActionsProps = {
  employeeId: number
  className?: string
}

const iconButtonClass =
  "size-9 shrink-0 text-muted-foreground hover:text-foreground"

export const EmployeeTableRowActions = ({
  employeeId,
  className,
}: EmployeeTableRowActionsProps) => {
  const detailPath = `/employees/${employeeId}`
  const editPath = `/employees/${employeeId}/edit`

  return (
    <div
      className={cn("flex items-center justify-end gap-0.5", className)}
      role="group"
      aria-label="Employee actions"
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={iconButtonClass}
            asChild
          >
            <Link to={detailPath} aria-label="View profile">
              <EyeIcon className="size-4" aria-hidden />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">View profile</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={iconButtonClass}
            asChild
          >
            <Link to={editPath} aria-label="Edit employee">
              <PencilIcon className="size-4" aria-hidden />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Edit</TooltipContent>
      </Tooltip>
    </div>
  )
}
