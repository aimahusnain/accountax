# AccounTax — Roadmap & Deferred Ideas

Things we intentionally have NOT built yet. Each entry notes why it's deferred
and what it depends on, so nothing gets forgotten.

## Accounting core (next major milestone)

- [ ] **Journal entries / ledgers** — double-entry bookkeeping. Chart of
      Accounts exists, but there are no transactions posting to it yet.
      *Depends on: journal entry model + account balances.*
- [ ] **Invoices** — sidebar placeholder exists. Needs customers table,
      invoice numbering, line items, status lifecycle (draft → sent → paid).
      *Permission `invoices:write` already defined in `src/lib/rbac.ts`.*
- [ ] **Expenses** — receipt capture, categories, approval flow for
      `finance_manager`. *Permission `expenses:write` exists.*
- [ ] **Bills / purchase orders** — for `purchase_manager` (`purchases:manage`).
- [ ] **Sales / quotations / customers** — for `sales_manager` (`sales:manage`).
- [ ] **Inventory** — products, stock, warehouses (`inventory:manage`).
- [ ] **Payroll** — sidebar placeholder exists. Large feature; defer until
      core accounting is stable.
- [ ] **Financial reports** — P&L, balance sheet, trial balance, cash-flow.
      *Permission `reports:read` exists; auditor/viewer roles depend on it.*
- [ ] **Budgets & approvals** — for `finance_manager` (`budgets:manage`).
- [ ] **Tax returns & tax reports** — for `tax_consultant` (`tax:manage`).
      Sales tax/VAT rules per jurisdiction is a big design decision.

## Accounts / Chart of Accounts

- [ ] **Edit account** — PATCH API exists but there's no edit UI yet.
- [ ] **Delete/deactivate account** — DELETE API exists, no UI. Should probably
      be "deactivate" not hard-delete once transactions reference accounts.
- [ ] **Account registers with real transactions** — the "View register"
      dialog is currently a preview.
- [ ] **Import chart of accounts** — CSV/Excel import for onboarding.
- [ ] **Multi-currency** — `openingBalance`/`bankBalance` are single-currency
      reals; needs currency column + FX handling.

## Auth & security

- [ ] **Email verification enforcement** — `emailVerified` is stored but
      `authorize` doesn't check it.
- [ ] **Email/password reset flow** — forgot-password API exists; verify the
      UI flow end-to-end and token expiry.
- [ ] **Rate limiter persistence** — `src/lib/rate-limit.ts` is in-memory;
      resets on restart and doesn't share state across instances. Move to
      Redis/Upstash before multi-instance deploy.
- [ ] **Audit log** — who changed what (role changes, account edits,
      deletions). Important once multiple users have write access.
- [ ] **Session management** — view/revoke active sessions per user.
- [ ] **2FA** — for super_admin / company_admin at minimum.

## Multi-tenancy / companies

- [ ] **Company scoping of business data** — `companyId` exists on `user`,
      but `chart_of_accounts` is still per-`userId`, not per-company. Decide:
      shared company books vs per-user books, then migrate.
- [ ] **Company settings page** — name, fiscal year, currency, tax settings.
- [ ] **Invitations** — admins create users with a temp password today;
      proper invite-by-email flow is better.
- [ ] **Subscriptions / billing** — `billing:manage` permission reserved for
      super_admin; Stripe integration deferred.

## UX / platform

- [ ] **Global search** — accounts, invoices, customers.
- [ ] **Bookmarks customization** — sidebar Bookmarks group is hardcoded;
      let users pin/unpin pages (needs a `user_bookmarks` table).
- [ ] **Notifications center** — in-app + email for approvals, overdue
      invoices, etc.
- [ ] **Dashboard widgets** — the stat cards on `/dashboard` are placeholders.
- [ ] **Onboarding checklist** — connect bank, invite accountant, import data.
- [ ] **Mobile app / PWA** — installable offline-capable client.
- [ ] **API keys for integrations** — public API for third parties (separate
      from `ADMIN_API_KEY`).
- [ ] **Webhooks** — invoice.paid, expense.approved, etc.

## Infra / ops

- [ ] **CI pipeline** — typecheck + lint + build on push.
- [ ] **E2E tests** — Playwright for auth + chart of accounts flows.
- [ ] **DB migrations discipline** — currently using `drizzle-kit push`;
      switch to versioned migrations before production data matters.
- [ ] **Backups** — Turso point-in-time recovery / export schedule.
- [ ] **Monitoring** — error tracking (Sentry), uptime checks.
- [ ] **Seed/demo data** — realistic demo company for sales/onboarding.
