import { Building2Icon, CreditCardIcon, GaugeIcon } from "lucide-react"

const highlights = [
  {
    icon: Building2Icon,
    title: "Tenant lifecycle",
    description: "Create organizations, set slugs, and control status from one place.",
  },
  {
    icon: CreditCardIcon,
    title: "Plans & trials",
    description: "Align subscriptions, trial windows, and billing references with your data model.",
  },
  {
    icon: GaugeIcon,
    title: "Limits that scale",
    description: "Enforce caps like max employees before HR data hits the tenant.",
  },
] as const

export const LoginHeroPanel = () => {
  return (
    <div className="relative hidden min-h-svh w-full flex-col justify-between overflow-hidden border-l border-border bg-muted p-10 lg:flex">
      <div
        className="pointer-events-none absolute inset-0 opacity-80 dark:opacity-60"
        aria-hidden
      >
        <div className="absolute -right-20 -top-28 size-112 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -bottom-36 -left-24 size-88 rounded-full bg-chart-2/25 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 size-128 -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-4/10 blur-3xl" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent via-muted/30 to-muted"
        aria-hidden
      />
      <div className="relative z-10 flex flex-1 flex-col justify-center gap-10">
        <div className="flex flex-col gap-3">
          <p className="text-primary text-xs font-semibold tracking-widest uppercase">
            Super admin
          </p>
          <h2 className="text-foreground font-heading max-w-md text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
            Operate every tenant from a single console.
          </h2>
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
            This workspace is for platform operators only—onboarding companies,
            subscriptions, and guardrails before their teams sign in to HRMS.
          </p>
        </div>
        <ul className="flex max-w-md flex-col gap-5">
          {highlights.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex gap-4">
              <div className="bg-background/80 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg border border-border shadow-sm backdrop-blur-sm">
                <Icon className="size-5" aria-hidden />
              </div>
              <div className="flex flex-col gap-0.5 pt-0.5">
                <span className="text-foreground text-sm font-medium">{title}</span>
                <span className="text-muted-foreground text-sm leading-snug">
                  {description}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-muted-foreground relative z-10 text-xs leading-relaxed">
        Secure session cookies are issued after sign-in. Use a strong password and
        sign out on shared devices.
      </p>
    </div>
  )
}
