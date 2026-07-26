import {
  KeyRoundIcon,
  LinkIcon,
  MoreVerticalIcon,
  PencilIcon,
  ShieldIcon,
  Trash2Icon,
} from "lucide-react"

import { When } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { AdminUser } from "@/types/user.interface"

import type { UserDeleteTarget } from "./user.types"

type UserTableRowActionsProps = {
  user: AdminUser
  isSelf: boolean
  canUpdate: boolean
  canDelete: boolean
  onEdit: (user: AdminUser) => void
  onPassword: (user: AdminUser) => void
  onRoles: (user: AdminUser) => void
  onLinkEmployee: (user: AdminUser) => void
  onDelete: (target: UserDeleteTarget) => void
}

export const UserTableRowActions = ({
  user,
  isSelf,
  canUpdate,
  canDelete,
  onEdit,
  onPassword,
  onRoles,
  onLinkEmployee,
  onDelete,
}: UserTableRowActionsProps) => {
  if (!canUpdate && !canDelete) {
    return null
  }

  const handleEdit = () => {
    onEdit(user)
  }

  const handleRoles = () => {
    onRoles(user)
  }

  const handlePassword = () => {
    onPassword(user)
  }

  const handleLinkEmployee = () => {
    onLinkEmployee(user)
  }

  const handleDelete = () => {
    if (isSelf) {
      return
    }
    onDelete({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
    })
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
            aria-label={`Actions for ${user.fullName}`}
          >
            <MoreVerticalIcon className="size-4" aria-hidden strokeWidth={2.25} />
            <span className="sr-only">Open actions</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <When condition={canUpdate}>
            <DropdownMenuItem onSelect={handleEdit}>
              <PencilIcon aria-hidden />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleRoles}>
              <ShieldIcon aria-hidden />
              Manage roles
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handlePassword}>
              <KeyRoundIcon aria-hidden />
              Set password
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleLinkEmployee}>
              <LinkIcon aria-hidden />
              Link employee
            </DropdownMenuItem>
          </When>

          <When condition={canUpdate && canDelete}>
            <DropdownMenuSeparator />
          </When>

          <When condition={canDelete}>
            <DropdownMenuItem
              variant="destructive"
              disabled={isSelf}
              onSelect={handleDelete}
            >
              <Trash2Icon aria-hidden />
              {isSelf ? "Cannot delete yourself" : "Delete"}
            </DropdownMenuItem>
          </When>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
