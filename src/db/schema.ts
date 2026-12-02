import { integer, primaryKey, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core"

export const companies = sqliteTable("companies", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const users = sqliteTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: integer("emailVerified", { mode: "timestamp_ms" }),
  image: text("image"),
  password: text("password"),
  role: text("role").notNull().default("viewer"),
  companyId: text("company_id").references(() => companies.id, {
    onDelete: "set null",
  }),
  // Pending invitation: inviteToken is set until the invitee accepts.
  inviteToken: text("invite_token"),
  inviteExpiresAt: integer("invite_expires_at", { mode: "timestamp_ms" }),
  invitedAt: integer("invited_at", { mode: "timestamp_ms" }),
})

export const accounts = sqliteTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [primaryKey({ columns: [account.provider, account.providerAccountId] })]
)

export const sessions = sqliteTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
})

export const chartOfAccounts = sqliteTable("chart_of_accounts", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  code: text("code").notNull().default(""),
  name: text("name").notNull(),
  accountType: text("account_type").notNull(),
  detailType: text("detail_type").notNull(),
  openingBalance: real("opening_balance").notNull().default(0),
  bankBalance: real("bank_balance"),
  isSubaccount: integer("is_subaccount", { mode: "boolean" })
    .notNull()
    .default(false),
  parentAccount: text("parent_account"),
  isLocked: integer("is_locked", { mode: "boolean" }).notNull().default(false),
  balanceAsOf: text("balance_as_of"),
  description: text("description"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const suppliers = sqliteTable("suppliers", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  code: text("code"),
  contactName: text("contact_name"),
  typeOfCredit: text("type_of_credit"),
  corporate: integer("corporate", { mode: "boolean" }).notNull().default(false),
  currency: text("currency").notNull().default("PKR"),
  taxId: text("tax_id"),
  ntnNo: text("ntn_no"),
  srbGstNo: text("srb_gst_no"),
  account: text("account"),
  email: text("email"),
  phone: text("phone"),
  phone2: text("phone_2"),
  fax: text("fax"),
  address: text("address"),
  postalCode: text("postal_code"),
  creditLimit: real("credit_limit").notNull().default(0),
  creditDays: integer("credit_days").notNull().default(0),
  class: text("class"),
  tax: text("tax"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  excludeFromLedger: integer("exclude_from_ledger", { mode: "boolean" })
    .notNull()
    .default(false),
  alsoShowAsCustomer: integer("also_show_as_customer", { mode: "boolean" })
    .notNull()
    .default(false),
  paymentTerms: text("payment_terms"),
  balance: real("balance").notNull().default(0),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const customers = sqliteTable("customers", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  title: text("title"),
  firstName: text("first_name"),
  middleName: text("middle_name"),
  lastName: text("last_name"),
  suffix: text("suffix"),
  companyName: text("company_name"),
  printName: text("print_name"),
  isSubCustomer: integer("is_sub_customer", { mode: "boolean" })
    .notNull()
    .default(false),
  parentCustomer: text("parent_customer"),
  contactName: text("contact_name"),
  email: text("email"),
  ccEmail: text("cc_email"),
  bccEmail: text("bcc_email"),
  phone: text("phone"),
  mobile: text("mobile"),
  fax: text("fax"),
  otherContact: text("other_contact"),
  website: text("website"),
  // Billing address (`address` is street line 1).
  address: text("address"),
  address2: text("address_2"),
  city: text("city"),
  state: text("state"),
  zip: text("zip"),
  country: text("country"),
  // Shipping address.
  sameAsBilling: integer("same_as_billing", { mode: "boolean" })
    .notNull()
    .default(true),
  shipAddress1: text("ship_address_1"),
  shipAddress2: text("ship_address_2"),
  shipCity: text("ship_city"),
  shipState: text("ship_state"),
  shipZip: text("ship_zip"),
  shipCountry: text("ship_country"),
  notes: text("notes"),
  // Payments.
  paymentMethod: text("payment_method"),
  paymentTerms: text("payment_terms"),
  language: text("language"),
  creditLimit: real("credit_limit").notNull().default(0),
  customerType: text("customer_type"),
  salesTax: text("sales_tax"),
  exemptionDetails: text("exemption_details"),
  openingBalance: real("opening_balance").notNull().default(0),
  balanceAsOf: text("balance_as_of"),
  balance: real("balance").notNull().default(0),
  taxId: text("tax_id"),
  // Up to a few custom fields stored as JSON [{name, value}].
  customFields: text("custom_fields"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const userBookmarks = sqliteTable("user_bookmarks", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  title: text("title").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
}, (t) => [uniqueIndex("user_bookmarks_user_url").on(t.userId, t.url)])

export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
})

export const verificationTokens = sqliteTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
  },
  (verificationToken) => [
    primaryKey({ columns: [verificationToken.identifier, verificationToken.token] }),
  ]
)
