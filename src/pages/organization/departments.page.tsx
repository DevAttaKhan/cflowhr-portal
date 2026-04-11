import { zodResolver } from "@hookform/resolvers/zod"
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { PlusIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { DataTable, PageFallback, WarningModal } from "@/components/common"
import { ListPagination } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { fuzzyFilter } from "@/lib/utils"
import {
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetDepartmentsQuery,
  useUpdateDepartmentMutation,
} from "@/store/apis/department.api"
import type { Department } from "@/types/department.interface"


import {
  departmentColumns,
  type DeleteTarget,
  type ToggleTarget,
} from "@/components/features/organization/departments/table-columns"
import { departmentFormSchema, type DepartmentFormValues } from "@/components/features/organization/departments/DepartmentForm.schema"

// ── Types ──────────────────────────────────────────────────────────────────────

type SheetMode = { type: "create" } | { type: "edit"; department: Department }

// ── Department form sheet ──────────────────────────────────────────────────────

type DepartmentFormSheetProps = {
  mode: SheetMode | null
  onClose: () => void
}

const DepartmentFormSheet = ({ mode, onClose }: DepartmentFormSheetProps) => {
  const isEdit = mode?.type === "edit"
  const department = isEdit ? mode.department : null

  const [create, { isLoading: isCreating }] = useCreateDepartmentMutation()
  const [update, { isLoading: isUpdating }] = useUpdateDepartmentMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: { name: "", code: "", description: "", isActive: true },
  })

  useEffect(() => {
    if (mode === null) return
    if (mode.type === "edit") {
      reset({
        name: mode.department.name,
        code: mode.department.code ?? "",
        description: mode.department.description ?? "",
        isActive: mode.department.isActive,
      })
    } else {
      reset({ name: "", code: "", description: "", isActive: true })
    }
  }, [mode, reset])

  const onSubmit = async (values: DepartmentFormValues) => {
    const payload = {
      name: values.name,
      code: values.code?.trim().toUpperCase() || null,
      description: values.description?.trim() || null,
    }
    try {
      if (isEdit && department) {
        await update({ id: department.id, body: payload }).unwrap()
        toast.success("Department updated")
      } else {
        await create(payload).unwrap()
        toast.success("Department created")
      }
      onClose()
    } catch {
      toast.error(
        isEdit ? "Failed to update department" : "Failed to create department"
      )
    }
  }

  const handleCancel = () => {
    reset({ name: "", code: "", description: "", isActive: true })
    onClose()
  }

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => !open && handleCancel()}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle>
            {isEdit ? "Edit Department" : "New Department"}
          </SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Update the department's name, code, or description."
              : "Add a new department to your organisation."}
          </SheetDescription>
        </SheetHeader>

        <form
          id="department-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5"
        >
          {/* Name */}
          <Field>
            <FieldLabel htmlFor="dept-name">
              Name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="dept-name"
              placeholder="e.g. Engineering"
              {...register("name")}
              className={errors.name ? "border-destructive" : undefined}
              aria-invalid={!!errors.name}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          {/* Code */}
          <Field>
            <FieldLabel htmlFor="dept-code">
              Code{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional · max 10 chars)
              </span>
            </FieldLabel>
            <Input
              id="dept-code"
              placeholder="e.g. ENG"
              maxLength={10}
              className={errors.code ? "border-destructive uppercase" : "uppercase"}
              {...register("code")}
              aria-invalid={!!errors.code}
            />
            <FieldError errors={[errors.code]} />
          </Field>

          {/* Description */}
          <Field>
            <FieldLabel htmlFor="dept-desc">
              Description{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </FieldLabel>
            <textarea
              id="dept-desc"
              rows={3}
              placeholder="Brief description of this department…"
              className={[
                "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
                errors.description ? "border-destructive" : "",
              ].join(" ")}
              {...register("description")}
              aria-invalid={!!errors.description}
            />
            <FieldError errors={[errors.description]} />
          </Field>
        </form>

        <SheetFooter className="gap-2 border-t px-6 py-4">
          <Button
            variant="outline"
            type="button"
            disabled={isSaving}
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button type="submit" form="department-form" disabled={isSaving}>
            {isSaving
              ? "Saving…"
              : isEdit
                ? "Save changes"
                : "Create department"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────────

export const DepartmentsPage = () => {
  const { data, isLoading, isError, refetch } = useGetDepartmentsQuery()
  const [update] = useUpdateDepartmentMutation()
  const [deleteDept, { isLoading: isDeleting }] = useDeleteDepartmentMutation()

  const [sheetMode, setSheetMode] = useState<SheetMode | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [toggleTarget, setToggleTarget] = useState<ToggleTarget | null>(null)
  const [sorting, setSorting] = useState<SortingState>([{ id: "name", desc: false }])
  const [globalFilter, setGlobalFilter] = useState("")

  const columns = useMemo(
    () =>
      departmentColumns(
        (d) => setSheetMode({ type: "edit", department: d }),
        (t) => setToggleTarget(t),
        (t) => setDeleteTarget(t)
      ),
    []
  )

  const table = useReactTable({
    data: data ?? [],
    columns: columns as any,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: fuzzyFilter,
    initialState: { pagination: { pageSize: 10 } },
    autoResetPageIndex: true,
  })

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteDept(deleteTarget.id).unwrap()
      toast.success(`"${deleteTarget.name}" deleted`)
    } catch {
      toast.error("Failed to delete department")
    } finally {
      setDeleteTarget(null)
    }
  }

  const handleToggle = async () => {
    if (!toggleTarget) return
    try {
      await update({
        id: toggleTarget.id,
        body: { isActive: !toggleTarget.isActive },
      }).unwrap()
      toast.success(
        `"${toggleTarget.name}" ${toggleTarget.isActive ? "deactivated" : "activated"}`
      )
    } catch {
      toast.error("Failed to update department status")
    } finally {
      setToggleTarget(null)
    }
  }

  const { pageIndex } = table.getState().pagination

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Departments</h1>
          <p className="text-muted-foreground text-sm">
            {data
              ? `${data.length} department${data.length !== 1 ? "s" : ""}`
              : "Manage your organisation's departments"}
          </p>
        </div>
        <Button onClick={() => setSheetMode({ type: "create" })}>
          <PlusIcon className="size-4" />
          Add department
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <Input
          placeholder="Search departments…"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="h-8 w-64"
        />
      </div>

      {/* Table */}
      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <DataTable table={table} />
        <ListPagination
          pageCount={table.getPageCount()}
          forcePage={pageIndex}
          onPageChange={(p) => table.setPageIndex(p)}
          showSummary
          totalItems={table.getFilteredRowModel().rows.length}
          pageSize={table.getState().pagination.pageSize}
          className="mt-4"
        />
      </PageFallback>

      {/* Create / edit sheet */}
      <DepartmentFormSheet
        mode={sheetMode}
        onClose={() => setSheetMode(null)}
      />

      {/* Delete confirmation */}
      <WarningModal
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        tone="danger"
        title={`Delete "${deleteTarget?.name}"?`}
        descriptionText="This is permanent. Employees assigned to this department will need to be reassigned."
        confirmLabel="Delete"
        confirmVariant="destructive"
        isConfirming={isDeleting}
        onConfirm={handleDelete}
      />

      {/* Toggle active/inactive */}
      <WarningModal
        open={toggleTarget !== null}
        onOpenChange={(open) => !open && setToggleTarget(null)}
        tone="warning"
        title={`${toggleTarget?.isActive ? "Deactivate" : "Activate"} "${toggleTarget?.name}"?`}
        descriptionText={
          toggleTarget?.isActive
            ? "Inactive departments are hidden from assignment forms but retain their employees."
            : "This department will appear in assignment dropdowns again."
        }
        confirmLabel={toggleTarget?.isActive ? "Deactivate" : "Activate"}
        onConfirm={handleToggle}
      />
    </div>
  )
}
