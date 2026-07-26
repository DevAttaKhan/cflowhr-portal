import { formatAttendanceDateTime } from "@/lib/attendance/format-dates"
import type { GeoViolation } from "@/types/geo-violation.interface"

type GeoViolationDetailsProps = {
  violation: GeoViolation
}

const DetailRow = ({
  label,
  value,
}: {
  label: string
  value: string
}) => (
  <div className="flex flex-col gap-0.5">
    <dt className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
      {label}
    </dt>
    <dd className="text-sm">{value}</dd>
  </div>
)

export const GeoViolationDetails = ({
  violation,
}: GeoViolationDetailsProps) => {
  const typeLabel = violation.violationType.replaceAll("_", " ")
  const distance =
    violation.distanceMeters != null
      ? `${Math.round(violation.distanceMeters)} m`
      : "—"

  return (
    <dl className="bg-muted/40 grid grid-cols-1 gap-4 rounded-md border p-4 sm:grid-cols-2">
      <DetailRow
        label="Employee"
        value={
          violation.employee
            ? `${violation.employee.fullName} (${violation.employee.employeeCode})`
            : "—"
        }
      />
      <DetailRow
        label="Occurred"
        value={formatAttendanceDateTime(violation.occurredAt)}
      />
      <DetailRow label="Type" value={typeLabel} />
      <DetailRow label="System action" value={violation.action} />
      <DetailRow
        label="Location"
        value={violation.workLocation?.name ?? "—"}
      />
      <DetailRow label="Distance" value={distance} />
    </dl>
  )
}
