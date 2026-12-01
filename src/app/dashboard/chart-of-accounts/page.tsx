import { redirect } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { asc, eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { chartOfAccounts } from "@/db/schema"
import { toAccount } from "@/lib/accounts"
import { hasPermission } from "@/lib/rbac"
import { getAccountLimits } from "@/lib/settings"
import { getCompanyName } from "@/lib/company"
import { ChartOfAccountsDashboard } from "@/components/chart-of-accounts"
import { DashboardTheme, ThemeToggle } from "@/components/dashboard-theme"

export const instant = false

export const metadata: Metadata = {
  title: "Chart of Accounts — AccounTax",
  description: "Manage your chart of accounts.",
}

export default async function AccountsPage() {
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/sign-in")
  }
  if (!hasPermission(session.user.role, "accounts:read")) {
    redirect("/dashboard")
  }
  const user = {
    name: session.user.name ?? "User",
    email: session.user.email ?? "",
    avatar: session.user.image,
    role: session.user.role,
    companyName: await getCompanyName(session.user.companyId),
  }

  const rows = await db
    .select()
    .from(chartOfAccounts)
    .where(eq(chartOfAccounts.userId, session.user.id))
    .orderBy(asc(chartOfAccounts.code), asc(chartOfAccounts.name))

  const accounts = rows.map(toAccount)
  const limits = await getAccountLimits()

  return (
    <DashboardTheme>
      <SidebarProvider>
        <AppSidebar user={user} />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link href="/dashboard" />}>
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Chart of Accounts</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <ThemeToggle className="ml-auto mr-2" />
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <div className="w-full px-5">
              <ChartOfAccountsDashboard
                initialAccounts={accounts}
                canWrite={hasPermission(session.user.role, "accounts:write")}
                maxDepth={limits.maxDepth}
                maxNameLength={limits.maxNameLength}
                maxCodeLength={limits.maxCodeLength}
                maxDescriptionLength={limits.maxDescriptionLength}
              />
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DashboardTheme>
  )
}
