import { AlertTriangle, Info } from "lucide-react"
import * as React from "react"

import { CircularLoader } from "@/components/common/CircularLoader"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export type WarningModalTone = "warning" | "danger" | "neutral"

export type WarningModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  /** Shown when `description` is omitted (plain string convenience). */
  descriptionText?: string
  confirmLabel?: string
  cancelLabel?: string
  confirmVariant?: "default" | "destructive"
  /** Visual emphasis: icon + colors. */
  tone?: WarningModalTone
  onConfirm: () => void | Promise<void>
  /** Disables actions and blocks dismiss while true (e.g. RTK mutation pending). */
  isConfirming?: boolean
  className?: string
}

const toneStyles: Record<
  WarningModalTone,
  { wrap: string; Icon: typeof AlertTriangle | typeof Info }
> = {
  warning: {
    wrap: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    Icon: AlertTriangle,
  },
  danger: {
    wrap: "bg-destructive/10 text-destructive",
    Icon: AlertTriangle,
  },
  neutral: {
    wrap: "bg-muted text-muted-foreground",
    Icon: Info,
  },
}

export const WarningModal = ({
  open,
  onOpenChange,
  title,
  description,
  descriptionText,
  confirmLabel = "Continue",
  cancelLabel = "Cancel",
  confirmVariant = "default",
  tone = "warning",
  onConfirm,
  isConfirming = false,
  className,
}: WarningModalProps) => {
  const body = description ?? descriptionText
  const hasDescription =
    body != null &&
    body !== "" &&
    (typeof body !== "string" || body.trim().length > 0)

  const handleOpenChange = (next: boolean) => {
    if (!next && isConfirming) {
      return
    }
    onOpenChange(next)
  }

  const handleConfirm = () => {
    void Promise.resolve(onConfirm())
  }

  const handleCancel = () => {
    if (isConfirming) {
      return
    }
    handleOpenChange(false)
  }

  const handleKeyDownCancel = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      handleCancel()
    }
  }

  const { wrap, Icon: ToneIcon } = toneStyles[tone]

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn("gap-6 sm:max-w-md", className)}
        {...(!hasDescription ? { "aria-describedby": undefined } : {})}
      >
        <div className="flex gap-4">
          <div
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-full",
              wrap
            )}
            aria-hidden
          >
            <ToneIcon className="size-5" strokeWidth={2} />
          </div>
          <DialogHeader className="flex-1 space-y-0">
            {/* Let Radix assign title/description ids — custom ids break TitleWarning / aria-labelledby */}
            <DialogTitle className="text-left">{title}</DialogTitle>
            {hasDescription ? (
              typeof body === "string" ? (
                <DialogDescription className="text-left leading-relaxed">
                  {body}
                </DialogDescription>
              ) : (
                <DialogDescription asChild>
                  <div className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </div>
                </DialogDescription>
              )
            ) : null}
          </DialogHeader>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isConfirming}
            onClick={handleCancel}
            onKeyDown={handleKeyDownCancel}
            aria-label={cancelLabel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            disabled={isConfirming}
            onClick={handleConfirm}
            aria-busy={isConfirming}
          >
            {isConfirming ? (
              <CircularLoader label="Confirming" className="size-4" />
            ) : (
              confirmLabel
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
