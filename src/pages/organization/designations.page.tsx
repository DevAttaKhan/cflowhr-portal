import { PagePlaceholder } from "@/components/common/page-placeholder"

export const DesignationsPage = () => (
  <PagePlaceholder
    title="Designations"
    description="Manage job designations / titles (Designation model). Each designation is unique per tenant and can be assigned to multiple employees."
    nextSteps={[
      "Table with employee count per designation",
      "Create / rename / delete designation",
      "Prevent deletion if employees hold this designation",
    ]}
  />
)
