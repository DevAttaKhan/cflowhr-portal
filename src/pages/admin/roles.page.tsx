import { PagePlaceholder } from "@/components/common/page-placeholder"

export const RolesPage = () => (
  <PagePlaceholder
    title="Roles & Permissions"
    description="Configure tenant roles and their permission sets (Role + Permission models). Roles are assigned to users and gate access across the app."
    nextSteps={[
      "Role list with isAdmin badge and assigned user count",
      "Create / edit role with name and description",
      "Permission matrix: toggle permission codes on/off per role",
      "Prevent deletion of roles that still have users assigned",
    ]}
  />
)
