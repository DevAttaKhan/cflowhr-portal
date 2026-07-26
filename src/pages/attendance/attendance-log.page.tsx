import { useAbility } from "@casl/react"
import { format, startOfMonth } from "date-fns"
import { useCallback, useMemo, useState } from "react"

import { PageFallback } from "@/components/common"
import { SelectDropdown } from "@/components/common/SelectDropdown"
import {
  AttendanceLogTableView,
  EditAttendanceSheet,
} from "@/components/features/attendance/log"
import {
  ATTENDANCE_STATUS_FILTER_OPTIONS,
  type AttendanceStatusFilterOption,
} from "@/components/features/attendance/log/attendance-log.options"
import type { EditAttendanceSheetMode } from "@/components/features/attendance/log/edit-attendance.types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AppAbility } from "@/lib/casl/ability"
import { useGetAttendancesQuery } from "@/store/apis/attendance.api"
import { useGetDepartmentsQuery } from "@/store/apis/department.api"
import type { Attendance, AttendanceStatus } from "@/types/attendance.interface"
import type { Department } from "@/types/department.interface"

const ALL_DEPARTMENT: Pick<Department, "id" | "name"> = {
  id: 0,
  name: "All departments",
}

export const AttendanceLogPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "attendance")

  const [from, setFrom] = useState(
    format(startOfMonth(new Date()), "yyyy-MM-dd")
  )
  const [to, setTo] = useState(format(new Date(), "yyyy-MM-dd"))
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | "">("")
  const [departmentId, setDepartmentId] = useState(0)
  const [globalFilter, setGlobalFilter] = useState("")
  const [editMode, setEditMode] = useState<EditAttendanceSheetMode | null>(null)

  const query = useMemo(
    () => ({
      from,
      to,
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(departmentId > 0 ? { departmentId } : {}),
    }),
    [from, to, statusFilter, departmentId]
  )

  const { data, isLoading, isError, refetch } = useGetAttendancesQuery(query)
  const { data: departments } = useGetDepartmentsQuery()

  const departmentOptions = useMemo(
    () => [ALL_DEPARTMENT, ...(departments ?? [])],
    [departments]
  )

  const defaultFrom = format(startOfMonth(new Date()), "yyyy-MM-dd")
  const defaultTo = format(new Date(), "yyyy-MM-dd")

  const hasActiveFilters =
    globalFilter.trim() !== "" ||
    statusFilter !== "" ||
    departmentId > 0 ||
    from !== defaultFrom ||
    to !== defaultTo

  const handleClearAllFilters = () => {
    setFrom(defaultFrom)
    setTo(defaultTo)
    setStatusFilter("")
    setDepartmentId(0)
    setGlobalFilter("")
  }

  const handleEdit = useCallback((attendance: Attendance) => {
    setEditMode({ type: "edit", attendance })
  }, [])

  const handleCloseEditSheet = useCallback(() => {
    setEditMode(null)
  }, [])

  const handleStatusFilterChange = (opt: AttendanceStatusFilterOption) => {
    setStatusFilter(opt.id)
  }

  const handleDepartmentChange = (opt: Pick<Department, "id" | "name">) => {
    setDepartmentId(opt.id)
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Attendance log</h1>
        <p className="text-muted-foreground text-sm">
          Daily attendance across the organisation with search and filters
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor="att-log-search">Search</Label>
            <Input
              id="att-log-search"
              type="search"
              placeholder="Employee name, code…"
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              autoComplete="off"
              aria-label="Search attendance log"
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
            <Label htmlFor="att-log-from">From</Label>
            <Input
              id="att-log-from"
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              aria-label="From date"
              className="h-10"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="att-log-to">To</Label>
            <Input
              id="att-log-to"
              type="date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              aria-label="To date"
              className="h-10"
            />
          </div>
          <SelectDropdown<AttendanceStatusFilterOption>
            label="Status"
            placeholder="Status…"
            options={ATTENDANCE_STATUS_FILTER_OPTIONS}
            value={statusFilter === "" ? "" : statusFilter}
            onChange={handleStatusFilterChange}
            displayKey="label"
            valueKey="id"
            searchable={false}
            triggerClassName="h-10 w-full justify-between font-normal"
          />
          <SelectDropdown
            label="Department"
            placeholder="Department…"
            options={departmentOptions}
            value={departmentId}
            onChange={handleDepartmentChange}
            displayKey="name"
            valueKey="id"
            triggerClassName="h-10 w-full justify-between font-normal"
          />
        </div>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <AttendanceLogTableView
          data={data ?? []}
          globalFilter={globalFilter}
          onGlobalFilterChange={setGlobalFilter}
          onEdit={handleEdit}
          canUpdate={canUpdate}
        />
      </PageFallback>

      <EditAttendanceSheet mode={editMode} onClose={handleCloseEditSheet} />
    </div>
  )
}
