import type { ReactNode } from "react"

type EmployeeDetailCellProps = {
  label: string
  value: ReactNode
  className?: string
}

export const EmployeeDetailCell = ({
  label,
  value,
  className,
}: EmployeeDetailCellProps) => {
  const display =
    value === null || value === undefined || value === "" ? "—" : value

  return (
    <div className={className}>
      <p className="text-muted-foreground mb-1 text-[11px] font-semibold tracking-widest uppercase">
        {label}
      </p>
      <div className="text-foreground text-sm leading-snug font-medium break-words">
        {display}
      </div>
    </div>
  )
}
