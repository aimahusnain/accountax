import type { suppliers } from "@/db/schema"
import { hasPermission } from "@/lib/rbac"

export function canWriteSuppliers(role: string | null | undefined) {
  return (
    hasPermission(role, "purchases:manage") ||
    hasPermission(role, "accounts:write")
  )
}

export const SUPPLIER_CURRENCIES = ["PKR", "USD"] as const
export const SUPPLIER_CREDIT_TYPES = ["Credit", "Cash"] as const

export type Supplier = {
  id: string
  name: string
  code: string | null
  contactName: string | null
  typeOfCredit: string | null
  corporate: boolean
  currency: string
  ntnNo: string | null
  srbGstNo: string | null
  account: string | null
  email: string | null
  phone: string | null
  phone2: string | null
  fax: string | null
  address: string | null
  postalCode: string | null
  creditLimit: number
  creditDays: number
  class: string | null
  tax: string | null
  isActive: boolean
  excludeFromLedger: boolean
  alsoShowAsCustomer: boolean
  paymentTerms: string | null
  balance: number
  notes: string | null
  createdAt: string
}

type Row = typeof suppliers.$inferSelect

export function toSupplier(row: Row): Supplier {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    contactName: row.contactName,
    typeOfCredit: row.typeOfCredit,
    corporate: row.corporate,
    currency: row.currency,
    ntnNo: row.ntnNo,
    srbGstNo: row.srbGstNo,
    account: row.account,
    email: row.email,
    phone: row.phone,
    phone2: row.phone2,
    fax: row.fax,
    address: row.address,
    postalCode: row.postalCode,
    creditLimit: row.creditLimit,
    creditDays: row.creditDays,
    class: row.class,
    tax: row.tax,
    isActive: row.isActive,
    excludeFromLedger: row.excludeFromLedger,
    alsoShowAsCustomer: row.alsoShowAsCustomer,
    paymentTerms: row.paymentTerms,
    balance: row.balance,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
  }
}
