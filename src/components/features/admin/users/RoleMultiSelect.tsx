import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import type { Role } from "@/types/role.interface"

type RoleMultiSelectProps = {
  roles: Role[]
  value: number[]
  onChange: (roleIds: number[]) => void
  label?: string
  error?: string
  disabled?: boolean
}

export const RoleMultiSelect = ({
  roles,
  value,
  onChange,
  label = "Roles",
  error,
  disabled = false,
}: RoleMultiSelectProps) => {
  const [open, setOpen] = useState(false)

  const selectedLabels = useMemo(() => {
    const map = new Map(roles.map((r) => [r.id, r.name]))
    return value
      .map((id) => map.get(id))
      .filter((name): name is string => Boolean(name))
  }, [roles, value])

  const handleToggle = (roleId: number, checked: boolean) => {
    if (checked) {
      onChange([...value, roleId])
      return
    }
    onChange(value.filter((id) => id !== roleId))
  }

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel>{label}</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-label={label}
            disabled={disabled}
            className={cn(
              "h-auto min-h-9 w-full justify-between font-normal",
              error && "border-destructive"
            )}
          >
            <span className="truncate text-left">
              {selectedLabels.length > 0
                ? selectedLabels.join(", ")
                : "Select roles…"}
            </span>
            <ChevronsUpDownIcon className="ml-2 size-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
          <Command>
            <CommandInput placeholder="Search roles…" />
            <CommandList>
              <CommandEmpty>No roles found.</CommandEmpty>
              <CommandGroup>
                {roles.map((role) => {
                  const checked = value.includes(role.id)
                  return (
                    <CommandItem
                      key={role.id}
                      value={`${role.name} ${role.code}`}
                      onSelect={() => handleToggle(role.id, !checked)}
                    >
                      <Checkbox
                        checked={checked}
                        className="mr-2"
                        aria-hidden
                        tabIndex={-1}
                      />
                      <span className="flex-1">{role.name}</span>
                      <span className="text-muted-foreground font-mono text-xs">
                        {role.scope}
                      </span>
                      {checked ? (
                        <CheckIcon className="ml-2 size-4 opacity-0" aria-hidden />
                      ) : null}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
