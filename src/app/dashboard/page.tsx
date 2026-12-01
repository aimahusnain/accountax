import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { AppSidebar } from "@/components/sidebar/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { auth } from "@/auth"
import { getCompanyName } from "@/lib/company"
import { DashboardTheme, ThemeToggle } from "@/components/dashboard-theme"

export const metadata: Metadata = {
  title: "Dashboard — AccounTax",
  description: "Your AccounTax dashboard.",
}

export const instant = false

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/sign-in")
  }

  const user = {
    name: session.user.name ?? "User",
    email: session.user.email ?? "",
    avatar: session.user.image,
    role: session.user.role,
    companyName: await getCompanyName(session.user.companyId),
  }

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
              <BreadcrumbItem>
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
              </BreadcrumbItem>
            </Breadcrumb>
          </div>
          <ThemeToggle className="ml-auto mr-2" />
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="w-full">
            <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] leading-tight tracking-tighter text-foreground">
              Welcome back{user.name !== "User" ? `, ${user.name.split(" ")[0]}` : ""}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Signed in as {user.email}. Your books, invoices, and reports will
              live here.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Invoices this month", value: "—" },
                { label: "Outstanding", value: "—" },
                { label: "Expenses", value: "—" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[14px] border border-border bg-card p-5"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-medium tracking-tight text-foreground">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-[14px] border border-border bg-card p-6">
              <h2 className="text-sm font-semibold text-foreground">
                Getting started
              </h2>
              <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
                Connect your bank, invite your accountant, and import your data
                — we&apos;ll help you finish setup on your demo call.
              </p>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
    </DashboardTheme>
  )
}
