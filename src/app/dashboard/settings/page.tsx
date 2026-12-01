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
import { auth } from "@/auth"
import { hasPermission } from "@/lib/rbac"
import { getAllSettings, SETTING_DEFS } from "@/lib/settings"
import { getCompanyName } from "@/lib/company"
import { SettingsForm } from "@/components/settings-form"
import { DashboardTheme, ThemeToggle } from "@/components/dashboard-theme"

export const instant = false

export const metadata: Metadata = {
  title: "Settings — AccounTax",
  description: "Platform limits and preferences.",
}

export default async function SettingsPage() {
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/sign-in")
  }
  if (!hasPermission(session.user.role, "company:manage")) {
    redirect("/dashboard")
  }

  const user = {
    name: session.user.name ?? "User",
    email: session.user.email ?? "",
    avatar: session.user.image,
    role: session.user.role,
    companyName: await getCompanyName(session.user.companyId),
  }

  const values = await getAllSettings()
  const fields = Object.entries(SETTING_DEFS).map(([key, def]) => ({
    key,
    ...def,
    value: values[key as keyof typeof values],
  }))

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
                    <BreadcrumbPage>Settings</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <ThemeToggle className="ml-auto mr-2" />
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <div className="w-full px-5">
              <SettingsForm fields={fields} />
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DashboardTheme>
  )
}
