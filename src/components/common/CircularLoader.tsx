import { Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

type CircularLoaderProps = {
  className?: string
  /** Visually hidden label for screen readers */
  label?: string
}

export const CircularLoader = ({
  className,
  label = "Loading",
}: CircularLoaderProps) => (
  <span className="inline-flex items-center justify-center" role="status">
    <Loader2Icon
      className={cn("size-4 animate-spin", className)}
      aria-hidden
    />
    <span className="sr-only">{label}</span>
  </span>
)
