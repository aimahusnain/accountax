import { redirect } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { eq } from "drizzle-orm"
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
import { db } from "@/db"
import { users } from "@/db/schema"
import { ROLE_LABELS, type Role } from "@/lib/rbac"
import { getCompanyName } from "@/lib/company"
import { ProfileForm } from "@/components/profile-form"
import { DashboardTheme, ThemeToggle } from "@/components/dashboard-theme"

export const instant = false

export const metadata: Metadata = {
  title: "Profile — AccounTax",
  description: "Manage your profile and password.",
}

export default async function ProfilePage() {
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/sign-in")
  }

  const [dbUser] = await db
    .select({ password: users.password })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1)

  const role = session.user.role
  const roleLabel =
    role && role in ROLE_LABELS ? ROLE_LABELS[role as Role] : "Member"
  const companyName = await getCompanyName(session.user.companyId)
  const user = {
    name: session.user.name ?? "User",
    email: session.user.email ?? "",
    avatar: session.user.image,
    role: session.user.role,
    companyName,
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
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link href="/dashboard" />}>
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Profile</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <ThemeToggle className="ml-auto mr-2" />
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <div className="w-full px-5">
              <ProfileForm
                name={user.name}
                email={user.email}
                roleLabel={roleLabel}
                companyName={companyName}
                hasPassword={Boolean(dbUser?.password)}
              />
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DashboardTheme>
  )
}
