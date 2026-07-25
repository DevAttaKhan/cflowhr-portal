import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { Permission } from "@/types/permission.interface"

type PermissionToggleRowProps = {
  permission: Permission
  checked: boolean
  onToggle: (permissionId: number, enabled: boolean) => void
  readOnly?: boolean
}

const formatActionLabel = (action: string): string => {
  if (!action) {
    return "Permission"
  }
  return action.replaceAll("_", " ")
}

export const PermissionToggleRow = ({
  permission,
  checked,
  onToggle,
  readOnly = false,
}: PermissionToggleRowProps) => {
  const switchId = `perm-${permission.id}`
  const actionLabel = formatActionLabel(permission.action)

  const handleCheckedChange = (enabled: boolean) => {
    if (readOnly) {
      return
    }
    onToggle(permission.id, enabled)
  }

  return (
    <div
      className={cn(
        "flex h-full items-center justify-between gap-3 rounded-md border px-3 py-2.5",
        checked ? "border-primary/30 bg-primary/5" : "border-border bg-background"
      )}
    >
      <div className="grid min-w-0 flex-1 gap-0.5">
        <label
          htmlFor={switchId}
          className="cursor-pointer text-sm font-medium capitalize"
        >
          {actionLabel}
        </label>
        <p className="text-muted-foreground truncate font-mono text-xs">
          {permission.code}
        </p>
        {permission.description ? (
          <p className="text-muted-foreground text-xs">
            {permission.description}
          </p>
        ) : null}
      </div>
      <Switch
        id={switchId}
        checked={checked}
        disabled={readOnly}
        onCheckedChange={handleCheckedChange}
        aria-label={`${actionLabel} permission${checked ? ", granted" : ", not granted"}`}
      />
    </div>
  )
}
