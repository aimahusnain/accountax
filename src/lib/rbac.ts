// Role-based access control for AccounTax.
// Roles map to permission strings; API routes and pages check
// hasPermission(role, "...") before allowing an action.

export const ROLES = [
  "super_admin",
  "company_admin",
  "accountant",
  "bookkeeper",
  "auditor",
  "finance_manager",
  "sales_manager",
  "purchase_manager",
  "inventory_manager",
  "employee",
  "viewer",
  "tax_consultant",
] as const

export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  company_admin: "Company Admin",
  accountant: "Accountant",
  bookkeeper: "Bookkeeper",
  auditor: "Auditor",
  finance_manager: "Finance Manager",
  sales_manager: "Sales Manager",
  purchase_manager: "Purchase Manager",
  inventory_manager: "Inventory Manager",
  employee: "Employee",
  viewer: "Viewer",
  tax_consultant: "Tax Consultant",
}

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  super_admin: "Complete system control: settings, users, subscriptions and companies.",
  company_admin: "Manages their company's accounting, users and settings.",
  accountant: "Manages accounts, journal entries, ledgers and financial reports.",
  bookkeeper: "Records daily transactions, expenses, income and invoices.",
  auditor: "Views financial records, verifies transactions and audits accounts.",
  finance_manager: "Oversees budgets, cash flow, financial performance and approvals.",
  sales_manager: "Manages sales, customers, quotations and sales invoices.",
  purchase_manager: "Manages suppliers, purchase orders and bills.",
  inventory_manager: "Manages products, stock, warehouses and inventory adjustments.",
  employee: "Submits expenses and views their own financial information.",
  viewer: "Read-only access to permitted records and reports.",
  tax_consultant: "Manages tax calculations, tax returns and tax-related reports.",
}

export type Permission =
  | "accounts:read"
  | "accounts:write"
  | "journal:write"
  | "reports:read"
  | "invoices:write"
  | "expenses:write"
  | "sales:manage"
  | "purchases:manage"
  | "inventory:manage"
  | "tax:manage"
  | "budgets:manage"
  | "users:manage"
  | "company:manage"
  | "billing:manage"

const ALL_PERMISSIONS: Permission[] = [
  "accounts:read",
  "accounts:write",
  "journal:write",
  "reports:read",
  "invoices:write",
  "expenses:write",
  "sales:manage",
  "purchases:manage",
  "inventory:manage",
  "tax:manage",
  "budgets:manage",
  "users:manage",
  "company:manage",
  "billing:manage",
]

const READ_ONLY_REPORTS: Permission[] = ["accounts:read", "reports:read"]

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  super_admin: ALL_PERMISSIONS,
  company_admin: ALL_PERMISSIONS.filter((p) => p !== "billing:manage"),
  accountant: [
    "accounts:read",
    "accounts:write",
    "journal:write",
    "reports:read",
    "invoices:write",
    "expenses:write",
    "tax:manage",
  ],
  bookkeeper: [
    "accounts:read",
    "accounts:write",
    "reports:read",
    "invoices:write",
    "expenses:write",
  ],
  auditor: READ_ONLY_REPORTS,
  finance_manager: [
    "accounts:read",
    "accounts:write",
    "journal:write",
    "reports:read",
    "invoices:write",
    "expenses:write",
    "budgets:manage",
    "tax:manage",
  ],
  sales_manager: [
    "accounts:read",
    "reports:read",
    "invoices:write",
    "sales:manage",
    "expenses:write",
  ],
  purchase_manager: [
    "accounts:read",
    "reports:read",
    "expenses:write",
    "purchases:manage",
  ],
  inventory_manager: [
    "accounts:read",
    "reports:read",
    "inventory:manage",
  ],
  employee: ["expenses:write"],
  viewer: READ_ONLY_REPORTS,
  tax_consultant: ["accounts:read", "reports:read", "tax:manage"],
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}

export function hasPermission(
  role: string | null | undefined,
  permission: Permission
): boolean {
  if (!role || !isRole(role)) return false
  return ROLE_PERMISSIONS[role].includes(permission)
}

/** Roles that may open the team/user administration page. */
export function canManageUsers(role: string | null | undefined): boolean {
  return hasPermission(role, "users:manage")
}

/**
 * Whether `actorRole` may assign `targetRole` to a user.
 * Only super admins can grant or revoke super_admin.
 */
export function canAssignRole(
  actorRole: string | null | undefined,
  targetRole: Role
): boolean {
  if (!isRole(actorRole)) return false
  if (targetRole === "super_admin") return actorRole === "super_admin"
  if (actorRole === "company_admin") {
    // Company admins can assign any non-super-admin role.
    return true
  }
  return actorRole === "super_admin"
}
