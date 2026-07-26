import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { LeaveAllocation } from "@/types/leave-allocation.interface"
import type { LeaveType } from "@/types/leave-type.interface"

import { AllocationTypeCell } from "./AllocationTypeCell"
import type { EmployeeAllocationRow } from "./group-allocations"

type LeaveAllocationsMatrixViewProps = {
  rows: EmployeeAllocationRow[]
  leaveTypes: LeaveType[]
  globalFilter: string
  canUpdate: boolean
  canCreate: boolean
  onEdit: (allocation: LeaveAllocation) => void
  onAllocate: (employeeId: number, leaveTypeId: number) => void
}

export const LeaveAllocationsMatrixView = ({
  rows,
  leaveTypes,
  globalFilter,
  canUpdate,
  canCreate,
  onEdit,
  onAllocate,
}: LeaveAllocationsMatrixViewProps) => {
  const query = globalFilter.trim().toLowerCase()
  const filtered = query
    ? rows.filter(
        (row) =>
          row.fullName.toLowerCase().includes(query) ||
          row.employeeCode.toLowerCase().includes(query)
      )
    : rows

  if (filtered.length === 0) {
    return (
      <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center text-sm">
        {rows.length === 0
          ? "No allocations for this year yet. Use Bulk allocate to seed balances from leave type defaults."
          : "No employees match your search."}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="bg-muted/40 sticky left-0 z-10 min-w-[200px]">
              Employee
            </TableHead>
            {leaveTypes.map((type) => (
              <TableHead key={type.id} className="min-w-[140px]">
                <div className="flex flex-col gap-0.5">
                  <Badge
                    variant="secondary"
                    className="w-fit font-mono text-xs"
                  >
                    {type.code}
                  </Badge>
                  <span className="text-muted-foreground text-xs font-normal">
                    {type.name}
                  </span>
                </div>
              </TableHead>
            ))}
            <TableHead className="min-w-[100px] text-right">Summary</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((row) => (
            <TableRow key={row.employeeId}>
              <TableCell className="bg-background sticky left-0 z-10">
                <div className="font-medium">{row.fullName}</div>
                <div className="text-muted-foreground font-mono text-xs">
                  {row.employeeCode}
                </div>
              </TableCell>
              {leaveTypes.map((type) => (
                <TableCell key={type.id} className="align-top">
                  <AllocationTypeCell
                    allocation={row.byTypeId[type.id]}
                    leaveType={type}
                    canUpdate={canUpdate}
                    canCreate={canCreate}
                    onEdit={onEdit}
                    onAllocate={onAllocate}
                    employeeId={row.employeeId}
                  />
                </TableCell>
              ))}
              <TableCell className="align-top text-right">
                <div className="text-sm font-semibold tabular-nums">
                  {row.totalAvailable}
                  <span className="text-muted-foreground font-normal">
                    {" "}
                    avail
                  </span>
                </div>
                <div className="text-muted-foreground text-xs tabular-nums">
                  {row.totalUsed} used of {row.totalGranted}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
