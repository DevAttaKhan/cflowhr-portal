/**
 * Pagination for list views. The npm package `react-pagination` targets React 0.13 and is
 * incompatible with modern React; this component uses `react-paginate`, the maintained standard.
 */
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { MouseEvent } from "react"
import ReactPaginate from "react-paginate"

import { cn } from "@/lib/utils"

type ListPaginationProps = {
  /** Total number of pages (TanStack: getPageCount()). */
  pageCount: number
  /** Current page index, zero-based (TanStack: pagination.pageIndex). */
  forcePage: number
  onPageChange: (pageIndexZeroBased: number) => void
  showSummary?: boolean
  totalItems?: number
  pageSize?: number
  className?: string
}

export const ListPagination = ({
  pageCount,
  forcePage,
  onPageChange,
  showSummary = false,
  totalItems,
  pageSize,
  className,
}: ListPaginationProps) => {
  if (pageCount <= 1) {
    return null
  }

  const currentPage = forcePage + 1
  const startItem =
    totalItems !== undefined && pageSize !== undefined
      ? forcePage * pageSize + 1
      : undefined
  const endItem =
    totalItems !== undefined && pageSize !== undefined
      ? Math.min((forcePage + 1) * pageSize, totalItems)
      : undefined

  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      {showSummary &&
      totalItems !== undefined &&
      startItem !== undefined &&
      endItem !== undefined ? (
        <p className="text-muted-foreground text-sm">
          Showing{" "}
          <span className="text-foreground font-medium">{startItem}</span> to{" "}
          <span className="text-foreground font-medium">{endItem}</span> of{" "}
          <span className="text-foreground font-medium">{totalItems}</span>{" "}
          results
        </p>
      ) : null}
      <ReactPaginate
        pageCount={pageCount}
        forcePage={forcePage}
        onPageChange={({ selected }) => {
          onPageChange(selected)
        }}
        marginPagesDisplayed={1}
        pageRangeDisplayed={3}
        previousLabel={
          <span className="inline-flex items-center gap-1">
            <ChevronLeft className="size-4" aria-hidden />
            Previous
          </span>
        }
        previousAriaLabel="Go to previous page"
        nextLabel={
          <span className="inline-flex items-center gap-1">
            Next
            <ChevronRight className="size-4" aria-hidden />
          </span>
        }
        nextAriaLabel="Go to next page"
        breakLabel="…"
        breakAriaLabels={{ backward: "Jump backward", forward: "Jump forward" }}
        hrefBuilder={() => "#"}
        onClick={(clickEvent) => {
          const ev = clickEvent.event as MouseEvent<HTMLAnchorElement>
          ev.preventDefault()
        }}
        containerClassName="mb-0 flex list-none flex-wrap items-center gap-1"
        pageClassName="inline-block"
        pageLinkClassName={cn(
          "border-border text-foreground inline-flex min-h-9 min-w-9 items-center justify-center rounded-md border bg-background px-2.5 text-sm",
          "hover:bg-muted focus-visible:ring-ring outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        )}
        activeClassName="[&>a]:bg-muted [&>a]:font-semibold"
        previousClassName="inline-block"
        nextClassName="inline-block"
        previousLinkClassName={cn(
          "inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-sm hover:bg-muted",
          "focus-visible:ring-ring outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        )}
        nextLinkClassName={cn(
          "inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-sm hover:bg-muted",
          "focus-visible:ring-ring outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        )}
        disabledClassName="pointer-events-none opacity-40"
        breakClassName="inline-flex items-center px-1"
        breakLinkClassName="text-muted-foreground inline-flex min-w-9 justify-center text-sm"
        ariaLabelBuilder={(page, selected) =>
          page === selected ? `Current page, page ${page}` : `Go to page ${page}`
        }
        extraAriaContext={` (page ${currentPage} of ${pageCount})`}
      />
    </div>
  )
}
