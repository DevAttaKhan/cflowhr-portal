import { PagePlaceholder } from "@/components/common/page-placeholder"

export const CreateEmployeePage = () => (
  <PagePlaceholder
    title="Add Employee"
    description="Multi-step form to onboard a new employee. Covers identity, contact, address, employment details, shift assignment, compensation, bank info, and tax fields as defined in the Employee model."
    nextSteps={[
      "Step 1 – Personal info: full name, CNIC, gender, DOB, blood group, nationality",
      "Step 2 – Contact: personal email, phone, emergency contact, current/permanent address",
      "Step 3 – Employment: department, designation, employment type, join date, shift",
      "Step 4 – Compensation & bank: basic salary, currency, bank name, IBAN",
      "Step 5 – Review & submit via POST /employees",
    ]}
  />
)
