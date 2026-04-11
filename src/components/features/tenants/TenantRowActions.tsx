import { MoreHorizontal } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"
import { toast } from "sonner"

import { WarningModal } from "@/components/common"
import { Button } from "@/components/ui/button"
import { extractErrorMessage } from "@/lib/error"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDeleteTenantMutation } from "@/store/apis/tenant.api"
import type { TenantListItem } from "@/types/tenant.interface"

type TenantRowActionsProps = {
  tenant: TenantListItem
}

export const TenantRowActions = ({ tenant }: TenantRowActionsProps) => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [runDeleteTenant, { isLoading: isDeleting }] = useDeleteTenantMutation()

  const handleCopySlug = async () => {
    try {
      await navigator.clipboard.writeText(tenant.slug)
      toast.success("Slug copied to clipboard")
    } catch {
      toast.error("Could not copy slug")
    }
  }

  const handleConfirmDelete = async () => {
    try {
      await runDeleteTenant(tenant.id).unwrap()
      toast.success("Tenant deleted")
      setDeleteModalOpen(false)
    } catch (err) {
      toast.error(extractErrorMessage(err) ?? "Could not delete tenant")
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={`Actions for ${tenant.name}`}
          >
            <MoreHorizontal className="size-4" aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild>
            <Link to={`/tenants/${tenant.id}`}>View</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={`/tenants/${tenant.id}/edit`}>Edit</Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              void handleCopySlug()
            }}
          >
            Copy slug
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={isDeleting}
            onClick={() => {
              setDeleteModalOpen(true)
            }}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <WarningModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title={`Delete “${tenant.name}”?`}
        description={
          <>
            This permanently removes the tenant and{" "}
            <strong>all related data</strong>. This cannot be undone.
          </>
        }
        confirmLabel="Delete tenant"
        cancelLabel="Cancel"
        confirmVariant="destructive"
        tone="danger"
        isConfirming={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
