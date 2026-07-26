import {
  EyeIcon,
  MoreVerticalIcon,
  PencilIcon,
  UserPlusIcon,
} from "lucide-react"
import { Link } from "react-router"

import { When } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Employee } from "@/types/employee.interface"

type EmployeeTableRowActionsProps = {
  employee: Employee
  canUpdateEmployee: boolean
  canCreateUser: boolean
  onCreateAccount: (employee: Employee) => void
}

export const EmployeeTableRowActions = ({
  employee,
  canUpdateEmployee,
  canCreateUser,
  onCreateAccount,
}: EmployeeTableRowActionsProps) => {
  const detailPath = `/employees/${employee.id}`
  const editPath = `/employees/${employee.id}/edit`
  const hasAccount = employee.userId != null || employee.user != null
  const showCreateAccount = canCreateUser && !hasAccount

  const handleCreateAccount = () => {
    onCreateAccount(employee)
  }

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-foreground hover:bg-muted h-8 w-8"
            aria-label={`Actions for ${employee.fullName}`}
          >
            <MoreVerticalIcon
              className="size-4"
              aria-hidden
              strokeWidth={2.25}
            />
            <span className="sr-only">Open actions</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem asChild>
            <Link to={detailPath}>
              <EyeIcon aria-hidden />
              View profile
            </Link>
          </DropdownMenuItem>

          <When condition={canUpdateEmployee}>
            <DropdownMenuItem asChild>
              <Link to={editPath}>
                <PencilIcon aria-hidden />
                Edit
              </Link>
            </DropdownMenuItem>
          </When>

          <When condition={showCreateAccount}>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleCreateAccount}>
              <UserPlusIcon aria-hidden />
              Create employee account
            </DropdownMenuItem>
          </When>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
