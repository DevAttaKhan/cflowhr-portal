import { PagePlaceholder } from "@/components/common/page-placeholder"

export const SubscriptionsPage = () => {
  return (
    <PagePlaceholder
      title="Subscriptions"
      description="Manage billing linkage and subscription state: plan type, trialEndsAt, external subscriptionId, and upgrades or downgrades per tenant."
      nextSteps={[
        "Integrate billing provider webhooks (when applicable)",
        "Edit tenant plan + trial extension",
        "Read-only sync with subscriptionId",
      ]}
    />
  )
}
