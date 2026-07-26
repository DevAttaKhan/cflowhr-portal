import { useAbility } from "@casl/react"
import { format, startOfMonth } from "date-fns"
import { useCallback, useMemo, useState } from "react"

import { PageFallback } from "@/components/common"
import {
  AttendanceLogTableView,
  EditAttendanceSheet,
} from "@/components/features/attendance/log"
import type { AppAbility } from "@/lib/casl/ability"
import { useGetAttendancesQuery } from "@/store/apis/attendance.api"
import { useGetDepartmentsQuery } from "@/store/apis/department.api"
import type { Attendance, AttendanceStatus } from "@/types/attendance.interface"

export const AttendanceLogPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdate = ability.can("update", "attendance")
  const [from, setFrom] = useState(format(startOfMonth(new Date()), "yyyy-MM-dd"))
  const [to, setTo] = useState(format(new Date(), "yyyy-MM-dd"))
  const [status, setStatus] = useState<"" | AttendanceStatus>("")
  const [departmentId, setDepartmentId] = useState("")
  const [globalFilter, setGlobalFilter] = useState("")
  const [editTarget, setEditTarget] = useState<Attendance | null>(null)

  const query = useMemo(
    () => ({
      from,
      to,
      ...(status ? { status } : {}),
      ...(departmentId ? { departmentId: Number(departmentId) } : {}),
    }),
    [from, to, status, departmentId]
  )

  const { data, isLoading, isError, refetch } = useGetAttendancesQuery(query)
  const { data: departments } = useGetDepartmentsQuery()

  const handleEdit = useCallback((attendance: Attendance) => {
    setEditTarget(attendance)
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Attendance log</h1>
        <p className="text-muted-foreground text-sm">
          Daily attendance across the organisation.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground text-xs">From</span>
          <input
            type="date"
            className="border-input bg-background h-9 rounded-md border px-3 text-sm"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            aria-label="From date"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground text-xs">To</span>
          <input
            type="date"
            className="border-input bg-background h-9 rounded-md border px-3 text-sm"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            aria-label="To date"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground text-xs">Status</span>
          <select
            className="border-input bg-background h-9 rounded-md border px-3 text-sm"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "" | AttendanceStatus)
            }
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="PRESENT">Present</option>
            <option value="LATE">Late</option>
            <option value="ABSENT">Absent</option>
            <option value="HALF_DAY">Half day</option>
            <option value="ON_LEAVE">On leave</option>
            <option value="WORK_FROM_HOME">WFH</option>
            <option value="WEEKEND">Weekend</option>
            <option value="HOLIDAY">Holiday</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground text-xs">Department</span>
          <select
            className="border-input bg-background h-9 min-w-40 rounded-md border px-3 text-sm"
            value={departmentId}
            onChange={(event) => setDepartmentId(event.target.value)}
            aria-label="Filter by department"
          >
            <option value="">All departments</option>
            {(departments ?? []).map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </label>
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

      <EditAttendanceSheet
        attendance={editTarget}
        onClose={() => setEditTarget(null)}
      />
    </div>
  )
}
