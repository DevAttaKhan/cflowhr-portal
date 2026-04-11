import { PagePlaceholder } from "@/components/common/page-placeholder"

export const DashboardPage = () => (
  <PagePlaceholder
    title="Dashboard"
    description="Tenant home screen. Summarises today's attendance snapshot, pending leave and attendance requests, headcount by department, and upcoming employee events (probation end, work anniversaries)."
    nextSteps={[
      "Today's punch summary: present, absent, late, on leave counts",
      "Pending requests widget: leave approvals + attendance regularizations",
      "Headcount by department bar chart",
      "Recent geo-fence violations alert strip",
      "Upcoming: probation confirmations, work anniversaries this week",
    ]}
  />
)
