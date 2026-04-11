import { AlertCircleIcon, RefreshCwIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

// ── Table skeleton ─────────────────────────────────────────────────────────────

const TableSkeleton = ({ rows = 6 }: { rows?: number }) => (
  <div className="flex flex-col gap-0 overflow-hidden rounded-lg border">
    {/* Header */}
    <div className="bg-muted/60 flex items-center gap-4 border-b px-4 py-3">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-16" />
      <Skeleton className="ml-auto h-4 w-24" />
    </div>
    {/* Rows */}
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className={cn(
          "flex items-center gap-4 px-4 py-3",
          i !== rows - 1 && "border-b"
        )}
      >
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="ml-auto h-5 w-16 rounded-full" />
        <Skeleton className="h-7 w-7 rounded-md" />
      </div>
    ))}
  </div>
)

// ── Error state ────────────────────────────────────────────────────────────────

const ErrorState = ({
  onRetry,
  message = "Something went wrong while loading this page.",
}: {
  onRetry?: () => void
  message?: string
}) => (
  <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed py-16 text-center">
    <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
      <AlertCircleIcon className="size-6 text-destructive" />
    </div>
    <div className="flex flex-col gap-1">
      <p className="text-sm font-medium">Failed to load</p>
      <p className="text-muted-foreground max-w-sm text-sm">{message}</p>
    </div>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RefreshCwIcon className="size-3.5" />
        Try again
      </Button>
    )}
  </div>
)

// ── PageFallback ───────────────────────────────────────────────────────────────

type PageFallbackProps = {
  isLoading: boolean
  isError: boolean
  /** Called when the user clicks "Try again". Pass RTK Query's `refetch`. */
  onRetry?: () => void
  /** Override the default table skeleton with a custom loader. */
  loadingFallback?: ReactNode
  /** Override the default error card. */
  errorFallback?: ReactNode
  /** Message shown in the default error card. */
  errorMessage?: string
  /** Number of skeleton rows. Default 6. */
  skeletonRows?: number
  children: ReactNode
}

export const PageFallback = ({
  isLoading,
  isError,
  onRetry,
  loadingFallback,
  errorFallback,
  errorMessage,
  skeletonRows = 6,
  children,
}: PageFallbackProps) => {
  if (isLoading) {
    return <>{loadingFallback ?? <TableSkeleton rows={skeletonRows} />}</>
  }
  if (isError) {
    return (
      <>
        {errorFallback ?? (
          <ErrorState onRetry={onRetry} message={errorMessage} />
        )}
      </>
    )
  }
  return <>{children}</>
}
