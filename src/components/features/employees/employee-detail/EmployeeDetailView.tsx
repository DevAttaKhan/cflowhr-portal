import type { LucideIcon } from "lucide-react"
import { Briefcase, UserRound, Wallet } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { Can } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Employee } from "@/types/employee.interface"
import { cn } from "@/lib/utils"

import { EmployeeDetailCell } from "./EmployeeDetailCell"
import {
  employeeStatusBadgeVariant,
  formatEmployeeDate,
  formatEnumLabel,
  formatSalaryDisplay,
  initialsFromName,
} from "./employee-detail-display"

type EmployeeDetailViewProps = {
  employee: Employee
}

const linkClass =
  "text-primary text-sm font-medium underline-offset-4 hover:underline"

const sectionDivider = "border-border/60 border-t"

type SectionVariant = "identity" | "employment" | "compensation"

const SECTION_ICON: Record<SectionVariant, LucideIcon> = {
  identity: UserRound,
  employment: Briefcase,
  compensation: Wallet,
}

const Section = ({
  variant,
  title,
  subtitle,
  children,
  withTopDivider = false,
}: {
  variant: SectionVariant
  title: string
  subtitle: string
  children: ReactNode
  withTopDivider?: boolean
}) => {
  const Icon = SECTION_ICON[variant]

  return (
    <section
      className={cn(
        "px-5 py-8 sm:px-8 sm:py-10",
        withTopDivider && sectionDivider,
      )}
    >
      <header className="mb-6 flex gap-3 sm:gap-4">
        <div
          className="border-border/60 bg-muted/60 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-md border sm:size-11"
          aria-hidden
        >
          <Icon className="size-5 sm:size-6" strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1 pt-px">
          <h2 className="text-foreground text-lg font-semibold tracking-tight sm:text-xl">
            {title}
          </h2>
          <p className="text-muted-foreground mt-1 max-w-2xl text-xs leading-relaxed sm:text-sm">
            {subtitle}
          </p>
        </div>
      </header>
      {children}
    </section>
  )
}

export const EmployeeDetailView = ({ employee }: EmployeeDetailViewProps) => {
  const editPath = `/employees/${employee.id}/edit`

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="link" className="text-muted-foreground h-auto p-0" asChild>
          <Link to="/employees">Back to employees</Link>
        </Button>
        <Can I="update" a="employee">
          <Button variant="secondary" size="sm" asChild>
            <Link to={editPath}>Edit profile</Link>
          </Button>
        </Can>
      </div>

      <div className="from-muted/40 via-background to-background border-border/80 mb-8 rounded-2xl border bg-linear-to-br p-6 sm:p-10 shadow-sm">
        <div className="flex flex-col items-start gap-8 md:flex-row md:items-center md:gap-10">
          <Avatar className="size-28 rounded-2xl text-2xl shadow-md ring-2 ring-background">
            {employee.avatarUrl ? (
              <AvatarImage
                src={employee.avatarUrl}
                alt={`${employee.fullName} photo`}
                className="rounded-2xl object-cover"
              />
            ) : null}
            <AvatarFallback className="bg-muted rounded-2xl text-2xl font-semibold">
              {initialsFromName(employee.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {employee.fullName}
              </h1>
              <Badge
                variant={employeeStatusBadgeVariant(employee.status)}
                className="w-fit shrink-0"
              >
                {formatEnumLabel(employee.status)}
              </Badge>
            </div>
            <p className="text-muted-foreground font-mono text-sm">
              {employee.employeeCode}
            </p>
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-border/60 bg-background/60 px-4 py-3 backdrop-blur-sm">
                <dt className="text-muted-foreground mb-0.5 text-[10px] font-semibold tracking-widest uppercase">
                  Department
                </dt>
                <dd className="text-sm font-medium leading-snug">
                  {employee.department.name}
                </dd>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/60 px-4 py-3 backdrop-blur-sm">
                <dt className="text-muted-foreground mb-0.5 text-[10px] font-semibold tracking-widest uppercase">
                  Role
                </dt>
                <dd className="text-sm font-medium leading-snug">
                  {employee.designation.title}
                </dd>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/60 px-4 py-3 backdrop-blur-sm">
                <dt className="text-muted-foreground mb-0.5 text-[10px] font-semibold tracking-widest uppercase">
                  Joined
                </dt>
                <dd className="text-sm font-medium leading-snug">
                  {formatEmployeeDate(employee.joinDate)}
                </dd>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/60 px-4 py-3 backdrop-blur-sm">
                <dt className="text-muted-foreground mb-0.5 text-[10px] font-semibold tracking-widest uppercase">
                  Employment
                </dt>
                <dd className="text-sm font-medium leading-snug">
                  {formatEnumLabel(employee.employmentType)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
        <Section
          variant="identity"
          title="Identity & contact"
          subtitle="Personal details, official ID, and how to reach this employee."
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <EmployeeDetailCell
              label="Gender"
              value={formatEnumLabel(employee.gender)}
            />
            <EmployeeDetailCell
              label="Date of birth"
              value={formatEmployeeDate(employee.dob)}
            />
            <EmployeeDetailCell label="Father name" value={employee.fatherName} />
            <EmployeeDetailCell label="CNIC" value={employee.cnic} />
            <EmployeeDetailCell label="Nationality" value={employee.nationality} />
            <EmployeeDetailCell
              label="Phone"
              value={
                employee.phone ? (
                  <a className={linkClass} href={`tel:${employee.phone}`}>
                    {employee.phone}
                  </a>
                ) : null
              }
            />
            <EmployeeDetailCell
              label="Personal email"
              value={
                employee.personalEmail ? (
                  <a className={linkClass} href={`mailto:${employee.personalEmail}`}>
                    {employee.personalEmail}
                  </a>
                ) : null
              }
            />
            <EmployeeDetailCell
              label="Work email"
              value={
                employee.workEmail ? (
                  <a className={linkClass} href={`mailto:${employee.workEmail}`}>
                    {employee.workEmail}
                  </a>
                ) : null
              }
            />
            <EmployeeDetailCell
              label="City"
              value={employee.city}
              className="sm:col-span-1"
            />
            <EmployeeDetailCell label="Province" value={employee.province} />
            {employee.permanentAddress ? (
              <EmployeeDetailCell
                label="Permanent address"
                value={employee.permanentAddress}
                className="sm:col-span-2 lg:col-span-3"
              />
            ) : null}
            <EmployeeDetailCell
              label="Current address"
              value={employee.currentAddress}
              className="sm:col-span-2 lg:col-span-3"
            />
            {employee.passportNo ? (
              <EmployeeDetailCell label="Passport" value={employee.passportNo} />
            ) : null}
            {employee.religion ? (
              <EmployeeDetailCell label="Religion" value={employee.religion} />
            ) : null}
            {employee.bloodGroup ? (
              <EmployeeDetailCell label="Blood group" value={employee.bloodGroup} />
            ) : null}
            {employee.maritalStatus ? (
              <EmployeeDetailCell
                label="Marital status"
                value={formatEnumLabel(employee.maritalStatus)}
              />
            ) : null}
            {employee.user ? (
              <EmployeeDetailCell
                label="Linked account"
                value={`${employee.user.fullName} (${employee.user.email})`}
                className="sm:col-span-2 lg:col-span-3"
              />
            ) : null}
          </div>
        </Section>

        <Section
          variant="employment"
          title="Employment"
          subtitle="Where they sit in the organisation, their role, schedule, and important dates."
          withTopDivider
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <EmployeeDetailCell label="Department" value={employee.department.name} />
            <EmployeeDetailCell
              label="Designation"
              value={employee.designation.title}
            />
            <EmployeeDetailCell
              label="Shift"
              value={employee.shift?.name ?? "—"}
            />
            <EmployeeDetailCell
              label="Employment type"
              value={formatEnumLabel(employee.employmentType)}
            />
            <EmployeeDetailCell
              label="Date joined"
              value={formatEmployeeDate(employee.joinDate)}
            />
            <EmployeeDetailCell
              label="Confirmation date"
              value={formatEmployeeDate(employee.confirmDate)}
            />
            {employee.resignDate || employee.lastWorkingDay ? (
              <>
                <EmployeeDetailCell
                  label="Resignation date"
                  value={formatEmployeeDate(employee.resignDate)}
                />
                <EmployeeDetailCell
                  label="Last working day"
                  value={formatEmployeeDate(employee.lastWorkingDay)}
                />
                <EmployeeDetailCell
                  label="Exit reason"
                  value={employee.exitReason}
                  className="sm:col-span-2 lg:col-span-3"
                />
              </>
            ) : null}
          </div>
        </Section>

        <Section
          variant="compensation"
          title="Compensation & banking"
          subtitle="Salary, payout details, and tax references. Treat as confidential and share only with authorised people."
          withTopDivider
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <EmployeeDetailCell
              label="Basic salary"
              value={formatSalaryDisplay(
                employee.basicSalary,
                employee.currency,
              )}
              className="sm:col-span-2 lg:col-span-1"
            />
            <EmployeeDetailCell label="Currency" value={employee.currency} />
            <EmployeeDetailCell label="Bank" value={employee.bankName} />
            <EmployeeDetailCell label="Branch" value={employee.bankBranch} />
            <EmployeeDetailCell label="Account number" value={employee.accountNo} />
            <EmployeeDetailCell label="IBAN" value={employee.iban} />
            <EmployeeDetailCell label="NTN" value={employee.ntn} />
            <EmployeeDetailCell
              label="Tax exempt"
              value={employee.taxExempt ? "Yes" : "No"}
            />
            <EmployeeDetailCell
              label="EOBI registration"
              value={employee.eobRegNo}
            />
          </div>
        </Section>

        <div
          className={cn(
            "bg-muted/40 text-muted-foreground border-border/60 border-t px-5 py-4 text-center text-xs sm:px-8",
          )}
        >
          Profile last updated {formatEmployeeDate(employee.updatedAt)}
        </div>
      </div>
    </div>
  )
}
