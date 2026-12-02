import type { customers } from "@/db/schema"
import { hasPermission } from "@/lib/rbac"

export function canWriteCustomers(role: string | null | undefined) {
  return (
    hasPermission(role, "sales:manage") ||
    hasPermission(role, "invoices:write") ||
    hasPermission(role, "accounts:write")
  )
}

export const CUSTOMER_TITLES = ["Mr.", "Ms.", "Mrs.", "Dr."] as const
export const CUSTOMER_PAYMENT_METHODS = [
  "Cash",
  "Check",
  "Credit card",
  "Bank transfer",
  "Other",
] as const
export const CUSTOMER_LANGUAGES = ["English", "Urdu"] as const

export type CustomField = { name: string; value: string }

export type Customer = {
  id: string
  name: string
  title: string | null
  firstName: string | null
  middleName: string | null
  lastName: string | null
  suffix: string | null
  companyName: string | null
  printName: string | null
  isSubCustomer: boolean
  parentCustomer: string | null
  contactName: string | null
  email: string | null
  ccEmail: string | null
  bccEmail: string | null
  phone: string | null
  mobile: string | null
  fax: string | null
  otherContact: string | null
  website: string | null
  address: string | null
  address2: string | null
  city: string | null
  state: string | null
  zip: string | null
  country: string | null
  sameAsBilling: boolean
  shipAddress1: string | null
  shipAddress2: string | null
  shipCity: string | null
  shipState: string | null
  shipZip: string | null
  shipCountry: string | null
  notes: string | null
  paymentMethod: string | null
  paymentTerms: string | null
  language: string | null
  creditLimit: number
  customerType: string | null
  salesTax: string | null
  exemptionDetails: string | null
  openingBalance: number
  balanceAsOf: string | null
  balance: number
  taxId: string | null
  customFields: CustomField[]
  createdAt: string
}

type Row = typeof customers.$inferSelect

function parseCustomFields(raw: string | null): CustomField[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (f): f is CustomField =>
          f != null && typeof f.name === "string" && typeof f.value === "string"
      )
      .slice(0, 10)
  } catch {
    return []
  }
}

export function toCustomer(row: Row): Customer {
  return {
    id: row.id,
    name: row.name,
    title: row.title,
    firstName: row.firstName,
    middleName: row.middleName,
    lastName: row.lastName,
    suffix: row.suffix,
    companyName: row.companyName,
    printName: row.printName,
    isSubCustomer: row.isSubCustomer,
    parentCustomer: row.parentCustomer,
    contactName: row.contactName,
    email: row.email,
    ccEmail: row.ccEmail,
    bccEmail: row.bccEmail,
    phone: row.phone,
    mobile: row.mobile,
    fax: row.fax,
    otherContact: row.otherContact,
    website: row.website,
    address: row.address,
    address2: row.address2,
    city: row.city,
    state: row.state,
    zip: row.zip,
    country: row.country,
    sameAsBilling: row.sameAsBilling,
    shipAddress1: row.shipAddress1,
    shipAddress2: row.shipAddress2,
    shipCity: row.shipCity,
    shipState: row.shipState,
    shipZip: row.shipZip,
    shipCountry: row.shipCountry,
    notes: row.notes,
    paymentMethod: row.paymentMethod,
    paymentTerms: row.paymentTerms,
    language: row.language,
    creditLimit: row.creditLimit,
    customerType: row.customerType,
    salesTax: row.salesTax,
    exemptionDetails: row.exemptionDetails,
    openingBalance: row.openingBalance,
    balanceAsOf: row.balanceAsOf,
    balance: row.balance,
    taxId: row.taxId,
    customFields: parseCustomFields(row.customFields),
    createdAt: row.createdAt.toISOString(),
  }
}
