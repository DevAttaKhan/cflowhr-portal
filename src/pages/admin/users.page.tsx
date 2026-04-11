import { PagePlaceholder } from "@/components/common/page-placeholder"

export const UsersPage = () => (
  <PagePlaceholder
    title="Users"
    description="Manage login accounts for this tenant (User model). Each user has an email, role, and can be linked to an Employee record."
    nextSteps={[
      "Table: email, full name, role, linked employee, active status, created at",
      "Invite / create user with role assignment",
      "Deactivate / reactivate user (isActive toggle)",
      "Link user account to an existing Employee record",
      "Reset password flow",
    ]}
  />
)
