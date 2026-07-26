import { When } from "@/components/common"
import { cn } from "@/lib/utils"

type InsightStat = {
  label: string
  value: string
  hint?: string
  accent?: "present" | "late" | "absent" | "hours"
}

type InsightStatCardsProps = {
  stats: InsightStat[]
}

const accentClass: Record<NonNullable<InsightStat["accent"]>, string> = {
  present: "border-emerald-500/25 bg-emerald-500/5",
  late: "border-amber-500/25 bg-amber-500/5",
  absent: "border-red-500/25 bg-red-500/5",
  hours: "border-sky-500/25 bg-sky-500/5",
}

const accentDot: Record<NonNullable<InsightStat["accent"]>, string> = {
  present: "bg-emerald-500",
  late: "bg-amber-500",
  absent: "bg-red-500",
  hours: "bg-sky-500",
}

export const InsightStatCards = ({ stats }: InsightStatCardsProps) => (
  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {stats.map((stat) => (
      <div
        key={stat.label}
        className={cn(
          "rounded-2xl border px-4 py-3.5",
          stat.accent
            ? accentClass[stat.accent]
            : "border-border/50 bg-card/40"
        )}
      >
        <div className="flex items-center gap-2">
          <When condition={Boolean(stat.accent)}>
            <span
              className={cn(
                "size-2 shrink-0 rounded-full",
                stat.accent ? accentDot[stat.accent] : null
              )}
              aria-hidden
            />
          </When>
          <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
            {stat.label}
          </p>
        </div>
        <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
          {stat.value}
        </p>
        <When condition={Boolean(stat.hint)}>
          <p className="text-muted-foreground mt-0.5 text-xs">{stat.hint}</p>
        </When>
      </div>
    ))}
  </div>
)
