import { Check, ChevronDown } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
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

type SelectDropdownProps<T extends Record<string, unknown>> = {
  options: T[]
  value?: string | number | null
  onChange: (option: T) => void
  displayKey: keyof T
  valueKey: keyof T
  label?: ReactNode
  placeholder?: string
  error?: string
  className?: string
  disabled?: boolean
  searchable?: boolean
  emptyMessage?: string
  /** Merged onto the trigger `Button` (e.g. match adjacent `Input` height/padding). */
  triggerClassName?: string
}

export const SelectDropdown = <T extends Record<string, unknown>>({
  options,
  value,
  onChange,
  displayKey,
  valueKey,
  label,
  placeholder = "Select an option...",
  error,
  className,
  disabled = false,
  searchable = true,
  emptyMessage = "No options found.",
  triggerClassName,
}: SelectDropdownProps<T>) => {
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")

  const selectedOption = useMemo(() => {
    if (value === null || value === undefined) {
      return null
    }
    return options.find((option) => option[valueKey] === value) ?? null
  }, [value, options, valueKey])

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchValue.trim()) {
      return options
    }
    const searchLower = searchValue.toLowerCase()
    return options.filter((option) => {
      const displayVal = String(option[displayKey] ?? "").toLowerCase()
      return displayVal.includes(searchLower)
    })
  }, [options, searchValue, displayKey, searchable])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setSearchValue("")
    }
  }

  const handleSelect = (selectedValue: string | number) => {
    const next = options.find((option) => option[valueKey] === selectedValue)
    if (next) {
      onChange(next)
    }
    setOpen(false)
    setSearchValue("")
  }

  const displayValue = selectedOption?.[displayKey]
    ? String(selectedOption[displayKey])
    : ""

  return (
    <Field className={className}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              "w-full justify-between font-normal",
              !displayValue && "text-muted-foreground",
              error && "border-destructive",
              triggerClassName
            )}
          >
            <span className="truncate first-letter:uppercase">
              {displayValue || placeholder}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-(--radix-popover-trigger-width) p-0"
          align="start"
          sideOffset={4}
        >
          <Command shouldFilter={false}>
            {searchable ? (
              <CommandInput
                placeholder="Search..."
                value={searchValue}
                onValueChange={setSearchValue}
              />
            ) : null}
            <CommandList>
              {filteredOptions.length === 0 ? (
                <CommandEmpty>{emptyMessage}</CommandEmpty>
              ) : (
                <CommandGroup>
                  {filteredOptions.map((option) => {
                    const optionValue = option[valueKey]
                    const optionDisplay = String(option[displayKey] ?? "")
                    const isSelected = value === optionValue
                    return (
                      <CommandItem
                        key={String(optionValue)}
                        value={String(optionValue)}
                        onSelect={() => handleSelect(optionValue as string | number)}
                        className="cursor-pointer"
                      >
                        <span className="flex-1 truncate capitalize">
                          {optionDisplay}
                        </span>
                        <Check
                          className={cn(
                            "ml-2 h-4 w-4 shrink-0",
                            isSelected ? "opacity-100" : "opacity-0"
                          )}
                        />
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error ? <FieldError errors={[{ message: error }]} /> : null}
    </Field>
  )
}
