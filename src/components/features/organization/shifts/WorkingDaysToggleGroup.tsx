import { cn } from "@/lib/utils"

const WEEKDAYS: { iso: number; label: string }[] = [
  { iso: 1, label: "Mon" },
  { iso: 2, label: "Tue" },
  { iso: 3, label: "Wed" },
  { iso: 4, label: "Thu" },
  { iso: 5, label: "Fri" },
  { iso: 6, label: "Sat" },
  { iso: 7, label: "Sun" },
]

type WorkingDaysToggleGroupProps = {
  value: number[]
  onChange: (days: number[]) => void
  disabled?: boolean
  error?: string
}

export const WorkingDaysToggleGroup = ({
  value,
  onChange,
  disabled = false,
  error,
}: WorkingDaysToggleGroupProps) => {
  const handleToggle = (iso: number) => {
    if (disabled) {
      return
    }
    const selected = value.includes(iso)
    const next = selected
      ? value.filter((d) => d !== iso)
      : [...value, iso].sort((a, b) => a - b)
    onChange(next)
  }

  return (
    <div className="grid gap-2">
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Working days (ISO: Mon=1 … Sun=7)"
      >
        {WEEKDAYS.map(({ iso, label }) => {
          const pressed = value.includes(iso)
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              aria-pressed={pressed}
              aria-label={`${label}${pressed ? ", selected" : ""}`}
              onClick={() => {
                handleToggle(iso)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  handleToggle(iso)
                }
              }}
              className={cn(
                "rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
                "focus-visible:ring-ring outline-none focus-visible:ring-2",
                pressed
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background hover:bg-muted/60",
                disabled && "pointer-events-none opacity-50",
              )}
            >
              {label}
            </button>
          )
        })}
      </div>
      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
