import { PagePlaceholder } from "@/components/common/page-placeholder"

export const DashboardPage = () => {
  return (
    <PagePlaceholder
      title="Dashboard"
      description="Overview of tenants, trial expiries, and subscription health. This screen will aggregate KPIs once APIs are connected."
      nextSteps={[
        "Wire super-admin metrics endpoints",
        "Charts for active vs suspended tenants",
        "Alerts for trials ending soon",
      ]}
    />
  )
}
