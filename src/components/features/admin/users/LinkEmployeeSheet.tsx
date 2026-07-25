import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { SelectDropdown } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { extractErrorMessage } from "@/lib/error"
import { useGetEmployeesPaginatedQuery } from "@/store/apis/employee.api"
import { useLinkUserEmployeeMutation } from "@/store/apis/user.api"

import type { UserLinkEmployeeSheetMode } from "./user.types"

type LinkEmployeeSheetProps = {
  mode: UserLinkEmployeeSheetMode
  onClose: () => void
}

type EmployeeOption = {
  id: number
  label: string
}

export const LinkEmployeeSheet = ({
  mode,
  onClose,
}: LinkEmployeeSheetProps) => {
  const user = mode?.type === "link" ? mode.user : null
  const { data: employeesPage, isLoading: isLoadingEmployees } =
    useGetEmployeesPaginatedQuery(
      { page: 1, limit: 100, order: "asc", sortBy: "fullName" },
      { skip: mode === null }
    )
  const [linkEmployee, { isLoading: isSaving }] = useLinkUserEmployeeMutation()
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    null
  )

  const options = useMemo((): EmployeeOption[] => {
    const rows = employeesPage?.data ?? []
    return rows
      .filter(
        (e) =>
          e.userId == null || (user != null && e.userId === user.id)
      )
      .map((e) => ({
        id: e.id,
        label: `${e.fullName} (${e.employeeCode})`,
      }))
  }, [employeesPage, user])

  useEffect(() => {
    if (user == null) {
      setSelectedEmployeeId(null)
      return
    }
    setSelectedEmployeeId(user.employee?.id ?? null)
  }, [user])

  const handleSave = async () => {
    if (!user) {
      return
    }
    try {
      await linkEmployee({
        id: user.id,
        body: { employeeId: selectedEmployeeId },
      }).unwrap()
      toast.success(
        selectedEmployeeId == null
          ? "Employee unlinked"
          : "Employee linked to user"
      )
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to link employee")
    }
  }

  const handleUnlink = async () => {
    if (!user) {
      return
    }
    try {
      await linkEmployee({
        id: user.id,
        body: { employeeId: null },
      }).unwrap()
      toast.success("Employee unlinked")
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Failed to unlink employee")
    }
  }

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Link employee</SheetTitle>
          <SheetDescription>
            {user
              ? `Connect ${user.fullName} to an employee record for attendance and leave.`
              : "Connect a login account to an employee record."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          {user?.employee ? (
            <p className="text-muted-foreground text-sm">
              Currently linked to{" "}
              <span className="text-foreground font-medium">
                {user.employee.fullName}
              </span>{" "}
              ({user.employee.employeeCode}).
            </p>
          ) : (
            <p className="text-muted-foreground text-sm">
              No employee linked yet.
            </p>
          )}

          <SelectDropdown
            label="Employee"
            options={options}
            value={selectedEmployeeId}
            onChange={(opt) => setSelectedEmployeeId(opt.id)}
            displayKey="label"
            valueKey="id"
            placeholder={
              isLoadingEmployees ? "Loading…" : "Select an employee…"
            }
            disabled={isLoadingEmployees || isSaving}
            emptyMessage="No unlinked employees available."
          />
        </div>

        <SheetFooter className="gap-2 border-t px-4 py-4 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          {user?.employee ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void handleUnlink()}
              disabled={isSaving}
            >
              Unlink
            </Button>
          ) : null}
          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving || selectedEmployeeId == null}
            aria-busy={isSaving}
          >
            {isSaving ? "Saving…" : "Link"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
