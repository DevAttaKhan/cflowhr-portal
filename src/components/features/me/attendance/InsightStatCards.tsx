import { When } from "@/components/common"
import { cn } from "@/lib/utils"

type InsightStat = {
  label: string
  value: string
  hint?: string
}

type InsightStatCardsProps = {
  stats: InsightStat[]
}

export const InsightStatCards = ({ stats }: InsightStatCardsProps) => (
  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {stats.map((stat) => (
      <div
        key={stat.label}
        className={cn(
          "border-border/50 bg-card/40 rounded-2xl border px-4 py-3.5"
        )}
      >
        <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
          {stat.label}
        </p>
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
