import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import type { Permission } from "@/types/permission.interface"

import { PermissionToggleRow } from "./PermissionToggleRow"

type PermissionResourceSectionProps = {
  resource: string
  permissions: Permission[]
  selectedIds: Set<number>
  onToggle: (permissionId: number, enabled: boolean) => void
  onToggleResource: (resourcePerms: Permission[], allOn: boolean) => void
  readOnly?: boolean
}

const formatResourceLabel = (resource: string): string =>
  resource.replaceAll("_", " ")

export const PermissionResourceSection = ({
  resource,
  permissions,
  selectedIds,
  onToggle,
  onToggleResource,
  readOnly = false,
}: PermissionResourceSectionProps) => {
  const grantedCount = permissions.filter((p) => selectedIds.has(p.id)).length
  const allSelected = grantedCount === permissions.length && permissions.length > 0
  const someSelected = grantedCount > 0 && !allSelected
  const switchId = `resource-all-${resource}`

  return (
    <section
      className="bg-card rounded-lg border"
      aria-labelledby={`resource-heading-${resource}`}
    >
      <div className="bg-muted/40 flex items-center justify-between gap-3 border-b px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <h3
            id={`resource-heading-${resource}`}
            className="truncate text-sm font-medium capitalize"
          >
            {formatResourceLabel(resource)}
          </h3>
          <Badge
            variant={grantedCount > 0 ? "default" : "secondary"}
            className="shrink-0 tabular-nums"
          >
            {grantedCount}/{permissions.length}
          </Badge>
          {someSelected ? (
            <span className="text-muted-foreground text-xs">Partial</span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Label
            htmlFor={switchId}
            className="text-muted-foreground text-xs font-normal"
          >
            {allSelected ? "All on" : "All"}
          </Label>
          <Switch
            id={switchId}
            checked={allSelected}
            disabled={readOnly || permissions.length === 0}
            onCheckedChange={(checked) =>
              onToggleResource(permissions, checked)
            }
            aria-label={
              readOnly
                ? `${formatResourceLabel(resource)} permissions overview`
                : `Toggle all ${formatResourceLabel(resource)} permissions`
            }
          />
        </div>
      </div>

      <ul
        className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2"
        role="list"
      >
        {permissions.map((perm) => (
          <li key={perm.id} className="min-w-0">
            <PermissionToggleRow
              permission={perm}
              checked={selectedIds.has(perm.id)}
              onToggle={onToggle}
              readOnly={readOnly}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
