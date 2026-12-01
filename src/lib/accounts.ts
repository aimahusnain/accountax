import type { chartOfAccounts } from "@/db/schema"

export type AccountType =
  | "Bank"
  | "Accounts receivable (A/R)"
  | "Other Current Assets"

export type Account = {
  id: string
  code: string
  name: string
  accountType: AccountType
  detailType: string
  balance: number
  isSubaccount?: boolean
  parentAccount?: string | null
  isLocked?: boolean
  description?: string | null
}

type Row = typeof chartOfAccounts.$inferSelect

export function toAccount(row: Row): Account {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    accountType: row.accountType as AccountType,
    detailType: row.detailType,
    balance: row.openingBalance,
    isSubaccount: row.isSubaccount,
    parentAccount: row.parentAccount,
    isLocked: row.isLocked,
    description: row.description,
  }
}
