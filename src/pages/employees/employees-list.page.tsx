import { debounce } from "lodash"
import { PlusIcon } from "lucide-react"
import { useAbility } from "@casl/react"
import { useCallback, useEffect, useMemo, useState } from "react"
import { Link } from "react-router"

import { Can, PageFallback } from "@/components/common"
import { SelectDropdown } from "@/components/common/SelectDropdown"
import {
  CreateEmployeeAccountSheet,
  EmployeesTableView,
} from "@/components/features/employees"
import type { CreateEmployeeAccountMode } from "@/components/features/employees/employee-account.types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AppAbility } from "@/lib/casl/ability"
import { useGetDepartmentsQuery } from "@/store/apis/department.api"
import { useGetDesignationsQuery } from "@/store/apis/designation.api"
import { useGetEmployeesPaginatedQuery } from "@/store/apis/employee.api"
import type { Department } from "@/types/department.interface"
import type { Designation } from "@/types/designation.interface"
import type {
  Employee,
  EmployeeSortFieldApi,
  EmployeeStatusApi,
  EmploymentTypeApi,
  SortOrderApi,
} from "@/types/employee.interface"

const PAGE_SIZE = 20
const SEARCH_DEBOUNCE_MS = 320

const ALL_DEPARTMENT: Pick<Department, "id" | "name"> = {
  id: 0,
  name: "All departments",
}

const ALL_DESIGNATION: Pick<Designation, "id" | "title"> = {
  id: 0,
  title: "All designations",
}

type StatusOption = { id: EmployeeStatusApi | ""; label: string }

const STATUS_FILTER_OPTIONS: StatusOption[] = [
  { id: "", label: "All statuses" },
  { id: "ACTIVE", label: "Active" },
  { id: "ON_LEAVE", label: "On leave" },
  { id: "SUSPENDED", label: "Suspended" },
  { id: "RESIGNED", label: "Resigned" },
  { id: "TERMINATED", label: "Terminated" },
  { id: "RETIRED", label: "Retired" },
]

type EmploymentFilterOption = { id: EmploymentTypeApi | ""; label: string }

const EMPLOYMENT_FILTER_OPTIONS: EmploymentFilterOption[] = [
  { id: "", label: "All types" },
  { id: "FULL_TIME", label: "Full time" },
  { id: "PART_TIME", label: "Part time" },
  { id: "CONTRACT", label: "Contract" },
  { id: "INTERN", label: "Intern" },
  { id: "PROBATION", label: "Probation" },
]

export const EmployeesListPage = () => {
  const ability = useAbility<AppAbility>()
  const canUpdateEmployee = ability.can("update", "employee")
  const canCreateUser = ability.can("create", "user")

  const [page, setPage] = useState(1)
  const [accountMode, setAccountMode] =
    useState<CreateEmployeeAccountMode>(null)
  const [searchInput, setSearchInput] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [sortBy, setSortBy] = useState<EmployeeSortFieldApi>("createdAt")
  const [order, setOrder] = useState<SortOrderApi>("desc")
  const [departmentId, setDepartmentId] = useState(0)
  const [designationId, setDesignationId] = useState(0)
  const [statusFilter, setStatusFilter] = useState<EmployeeStatusApi | "">("")
  const [employmentFilter, setEmploymentFilter] = useState<
    EmploymentTypeApi | ""
  >("")

  const { data: departments } = useGetDepartmentsQuery()
  const { data: designations } = useGetDesignationsQuery()

  const applyDebouncedSearch = useMemo(
    () =>
      debounce((raw: string) => {
        const next = raw.trim()
        setDebouncedSearch((prev) => {
          if (prev !== next) {
            queueMicrotask(() => {
              setPage(1)
            })
          }
          return next
        })
      }, SEARCH_DEBOUNCE_MS),
    [],
  )

  useEffect(() => {
    applyDebouncedSearch(searchInput)
  }, [searchInput, applyDebouncedSearch])

  useEffect(
    () => () => {
      applyDebouncedSearch.cancel()
    },
    [applyDebouncedSearch],
  )

  const queryArg = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      order,
      sortBy,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(departmentId > 0 ? { departmentId } : {}),
      ...(designationId > 0 ? { designationId } : {}),
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(employmentFilter ? { employmentType: employmentFilter } : {}),
    }),
    [
      page,
      order,
      sortBy,
      debouncedSearch,
      departmentId,
      designationId,
      statusFilter,
      employmentFilter,
    ],
  )

  const { data, isLoading, isFetching, isError, refetch } =
    useGetEmployeesPaginatedQuery(queryArg)

  const effectivePage = useMemo(() => {
    const meta = data?.meta
    if (!meta) {
      return page
    }
    if (meta.totalPages <= 0) {
      return 1
    }
    return Math.min(page, meta.totalPages)
  }, [data?.meta, page])

  useEffect(() => {
    const meta = data?.meta
    if (!meta) {
      return
    }
    queueMicrotask(() => {
      if (meta.totalPages === 0 && page !== 1) {
        setPage(1)
        return
      }
      if (meta.totalPages > 0 && page > meta.totalPages) {
        setPage(meta.totalPages)
      }
    })
  }, [data?.meta, page])

  const departmentOptions = useMemo(() => {
    return [ALL_DEPARTMENT, ...(departments ?? [])]
  }, [departments])

  const designationOptions = useMemo(() => {
    return [ALL_DESIGNATION, ...(designations ?? [])]
  }, [designations])

  const handleSortChange = (field: EmployeeSortFieldApi, nextOrder: SortOrderApi) => {
    setSortBy(field)
    setOrder(nextOrder)
    setPage(1)
  }

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    departmentId > 0 ||
    designationId > 0 ||
    statusFilter !== "" ||
    employmentFilter !== ""

  const handleClearAllFilters = () => {
    applyDebouncedSearch.cancel()
    setSearchInput("")
    setDebouncedSearch("")
    setDepartmentId(0)
    setDesignationId(0)
    setStatusFilter("")
    setEmploymentFilter("")
    setPage(1)
  }

  const handleCreateAccount = useCallback((employee: Employee) => {
    setAccountMode({
      type: "create-account",
      employee: {
        id: employee.id,
        fullName: employee.fullName,
        workEmail: employee.workEmail,
        personalEmail: employee.personalEmail,
        phone: employee.phone,
      },
    })
  }, [])

  const handleCloseAccountSheet = useCallback(() => {
    setAccountMode(null)
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Employees</h1>
          <p className="text-muted-foreground text-sm">
            Directory with search, filters, and sorting
          </p>
        </div>
        <Can I="create" a="employee">
          <Button type="button" asChild>
            <Link to="/employees/new">
              <PlusIcon className="size-4" aria-hidden />
              Add employee
            </Link>
          </Button>
        </Can>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col mb-4 gap-3 sm:flex-row sm:items-end sm:gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor="emp-search">Search</Label>
            <Input
              id="emp-search"
              type="search"
              placeholder="Name, code, email, phone…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              autoComplete="off"
              aria-label="Search employees"
              className="max-w-2xl"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="shrink-0 sm:h-10"
            disabled={!hasActiveFilters}
            onClick={handleClearAllFilters}
            aria-label="Clear all filters"
          >
            Clear all filters
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectDropdown
            label="Department"
            placeholder="Department…"
            options={departmentOptions}
            value={departmentId}
            onChange={(opt) => {
              setDepartmentId(opt.id)
              setPage(1)
            }}
            displayKey="name"
            valueKey="id"
            triggerClassName="h-10 w-full justify-between font-normal"
          />
          <SelectDropdown
            label="Designation"
            placeholder="Designation…"
            options={designationOptions}
            value={designationId}
            onChange={(opt) => {
              setDesignationId(opt.id)
              setPage(1)
            }}
            displayKey="title"
            valueKey="id"
            triggerClassName="h-10 w-full justify-between font-normal"
          />
          <SelectDropdown<StatusOption>
            label="Status"
            placeholder="Status…"
            options={STATUS_FILTER_OPTIONS}
            value={statusFilter === "" ? "" : statusFilter}
            onChange={(opt) => {
              setStatusFilter(opt.id)
              setPage(1)
            }}
            displayKey="label"
            valueKey="id"
            triggerClassName="h-10 w-full justify-between font-normal"
          />
          <SelectDropdown<EmploymentFilterOption>
            label="Employment type"
            placeholder="Type…"
            options={EMPLOYMENT_FILTER_OPTIONS}
            value={employmentFilter === "" ? "" : employmentFilter}
            onChange={(opt) => {
              setEmploymentFilter(opt.id)
              setPage(1)
            }}
            displayKey="label"
            valueKey="id"
            triggerClassName="h-10 w-full justify-between font-normal"
          />
        </div>
      </div>

      <PageFallback isLoading={isLoading} isError={isError} onRetry={refetch}>
        <EmployeesTableView
          data={data?.data ?? []}
          meta={data?.meta}
          isLoading={isFetching}
          page={effectivePage}
          pageSize={PAGE_SIZE}
          sortBy={sortBy}
          order={order}
          canUpdateEmployee={canUpdateEmployee}
          canCreateUser={canCreateUser}
          onPageChange={setPage}
          onSortChange={handleSortChange}
          onCreateAccount={handleCreateAccount}
        />
      </PageFallback>

      <CreateEmployeeAccountSheet
        mode={accountMode}
        onClose={handleCloseAccountSheet}
      />
    </div>
  )
}
