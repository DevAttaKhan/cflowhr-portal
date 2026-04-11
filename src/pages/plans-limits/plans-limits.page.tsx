import { PagePlaceholder } from "@/components/common/page-placeholder"

export const PlansLimitsPage = () => {
  return (
    <PagePlaceholder
      title="Plans & limits"
      description="Configure how plans map to enforcement flags (e.g. maxEmployees) and document what the app layer must validate against the Tenant model."
      nextSteps={[
        "Reference PlanType enum from backend / Prisma",
        "UI to adjust maxEmployees and related caps per tenant",
        "Audit log for limit changes",
      ]}
    />
  )
}
