import { PencilIcon, PlusIcon } from "lucide-react"

import { When } from "@/components/common"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { LeaveAllocation } from "@/types/leave-allocation.interface"
import type { LeaveType } from "@/types/leave-type.interface"

type AllocationTypeCellProps = {
  allocation: LeaveAllocation | undefined
  leaveType: LeaveType
  canUpdate: boolean
  canCreate: boolean
  onEdit: (allocation: LeaveAllocation) => void
  onAllocate: (employeeId: number, leaveTypeId: number) => void
  employeeId: number
}

export const AllocationTypeCell = ({
  allocation,
  leaveType,
  canUpdate,
  canCreate,
  onEdit,
  onAllocate,
  employeeId,
}: AllocationTypeCellProps) => {
  if (!allocation) {
    return (
      <div className="flex flex-col items-start gap-1 py-1">
        <span className="text-muted-foreground text-xs">Not set</span>
        <When condition={canCreate}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            aria-label={`Allocate ${leaveType.code}`}
            onClick={() => onAllocate(employeeId, leaveType.id)}
          >
            <PlusIcon className="size-3" aria-hidden />
            Allocate
          </Button>
        </When>
      </div>
    )
  }

  const depleted = allocation.availableDays <= 0
  const low = !depleted && allocation.availableDays <= 2

  return (
    <div className="flex items-start justify-between gap-2 py-1">
      <div className="min-w-0">
        <div
          className={cn(
            "text-sm font-semibold tabular-nums",
            depleted && "text-destructive",
            low && "text-amber-700 dark:text-amber-400"
          )}
        >
          {allocation.availableDays}
          <span className="text-muted-foreground font-normal">
            {" "}
            / {allocation.totalDays + allocation.carriedDays}
          </span>
        </div>
        <div className="text-muted-foreground text-xs tabular-nums">
          Used {allocation.usedDays}
          <When condition={allocation.carriedDays > 0}>
            <span> · Carried {allocation.carriedDays}</span>
          </When>
        </div>
      </div>
      <When condition={canUpdate}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 shrink-0"
          aria-label={`Edit ${leaveType.code} allocation`}
          onClick={() => onEdit(allocation)}
        >
          <PencilIcon className="size-3.5" aria-hidden />
        </Button>
      </When>
    </div>
  )
}
