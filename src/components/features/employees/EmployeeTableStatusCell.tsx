import { ChevronDownIcon } from "lucide-react"
import { useState } from "react"

import { WarningModal } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { extractErrorMessage } from "@/lib/error"
import { cn } from "@/lib/utils"
import { useUpdateEmployeeStatusMutation } from "@/store/apis/employee.api"
import type { Employee, EmployeeStatusApi } from "@/types/employee.interface"
import { toast } from "sonner"

import { EMPLOYEE_STATUS_OPTIONS } from "./CreateEmployeeForm.options"
import { employeeStatusBadgeVariant } from "./employee-detail/employee-detail-display"

type EmployeeTableStatusCellProps = {
  employee: Employee
}

const statusLabel = (status: EmployeeStatusApi): string => {
  const found = EMPLOYEE_STATUS_OPTIONS.find((o) => o.value === status)
  return found?.label ?? status.replace(/_/g, " ")
}

export const EmployeeTableStatusCell = ({
  employee,
}: EmployeeTableStatusCellProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingStatus, setPendingStatus] = useState<EmployeeStatusApi | null>(
    null,
  )
  const [updateStatus, { isLoading }] = useUpdateEmployeeStatusMutation()

  const handleSelectStatus = (next: EmployeeStatusApi) => {
    if (next === employee.status) {
      return
    }
    setPendingStatus(next)
    setConfirmOpen(true)
  }

  const handleConfirm = async () => {
    if (pendingStatus == null) {
      return
    }
    try {
      await updateStatus({
        id: employee.id,
        status: pendingStatus,
      }).unwrap()
      toast.success("Status updated")
      setConfirmOpen(false)
      setPendingStatus(null)
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Could not update status")
    }
  }

  const handleConfirmOpenChange = (open: boolean) => {
    setConfirmOpen(open)
    if (!open) {
      setPendingStatus(null)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isLoading}
            className={cn(
              "h-auto gap-1.5 px-2 py-1 font-normal",
              "hover:bg-muted/80",
            )}
            aria-label={`Change status, currently ${statusLabel(employee.status)}`}
            aria-haspopup="menu"
          >
            <Badge
              variant={employeeStatusBadgeVariant(employee.status)}
              className="pointer-events-none font-normal"
            >
              {statusLabel(employee.status)}
            </Badge>
            <ChevronDownIcon
              className="text-muted-foreground size-3.5 shrink-0"
              aria-hidden
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            Set status
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {EMPLOYEE_STATUS_OPTIONS.map((opt) => (
            <DropdownMenuItem
              key={opt.value}
              onSelect={() => {
                handleSelectStatus(opt.value as EmployeeStatusApi)
              }}
            >
              {opt.label}
              {employee.status === opt.value ? (
                <span className="text-muted-foreground ml-auto text-xs">
                  Current
                </span>
              ) : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <WarningModal
        open={confirmOpen}
        onOpenChange={handleConfirmOpenChange}
        title="Change employee status?"
        tone="warning"
        description={
          <>
            You are about to set{" "}
            <span className="text-foreground font-medium">
              {employee.fullName}
            </span>{" "}
            from{" "}
            <span className="text-foreground font-medium">
              {statusLabel(employee.status)}
            </span>{" "}
            to{" "}
            <span className="text-foreground font-medium">
              {pendingStatus != null ? statusLabel(pendingStatus) : "—"}
            </span>
            . This applies immediately after you confirm.
          </>
        }
        confirmLabel="Confirm change"
        cancelLabel="Cancel"
        onConfirm={handleConfirm}
        isConfirming={isLoading}
      />
    </>
  )
}
