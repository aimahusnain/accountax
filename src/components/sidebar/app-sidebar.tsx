"use client"

import * as React from "react"
import {
  BookOpen,
  Bot,
  Building2,
  Frame,
  LifeBuoy,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
  Users,
} from "lucide-react"

import { canManageUsers, hasPermission, ROLE_LABELS, type Role } from "@/lib/rbac"

import { NavMain } from "@/components/sidebar/nav-main"
import { NavUser } from "@/components/sidebar/nav-user"
import { TeamSwitcher } from "@/components/sidebar/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

// This is sample data.
const data = {
  navMain: [
    {
      title: "Playground",
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: "History",
          url: "#",
        },
        {
          title: "Starred",
          url: "#",
        },
        {
          title: "Settings",
          url: "#",
        },
      ],
    },
    {
      title: "Models",
      url: "#",
      icon: Bot,
      items: [
        {
          title: "Genesis",
          url: "#",
        },
        {
          title: "Explorer",
          url: "#",
        },
        {
          title: "Quantum",
          url: "#",
        },
      ],
    },
    {
      title: "Documentation",
      url: "#",
      icon: BookOpen,
      items: [
        {
          title: "Introduction",
          url: "#",
        },
        {
          title: "Get Started",
          url: "#",
        },
        {
          title: "Tutorials",
          url: "#",
        },
        {
          title: "Changelog",
          url: "#",
        },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "#",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "#",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Chart of Accounts",
      url: "/dashboard/chart-of-accounts",
      icon: BookOpen,
    },
    {
      name: "Team",
      url: "/dashboard/team",
      icon: Users,
    },
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: {
    name: string
    email: string
    avatar?: string | null
    role?: string | null
    companyName?: string | null
  }
}) {
  const roleLabel =
    user.role && user.role in ROLE_LABELS
      ? ROLE_LABELS[user.role as Role]
      : "Member"
  const teams = [
    {
      name: user.companyName ?? "Personal workspace",
      logo: Building2,
      plan: roleLabel,
    },
  ]
  const canManageCompany = hasPermission(user.role, "company:manage")
  const links = [
    {
      title: "Chart of Accounts",
      url: "/dashboard/chart-of-accounts",
      icon: BookOpen,
    },
    ...(canManageUsers(user.role)
      ? [{ title: "Team", url: "/dashboard/team", icon: Users }]
      : []),
    ...(canManageCompany
      ? [{ title: "Settings", url: "/dashboard/settings", icon: Settings2 }]
      : []),
    { title: "Support", url: "/dashboard/support", icon: LifeBuoy },
    ...data.projects
      .filter((project) => project.url === "#")
      .map((project) => ({
        title: project.name,
        url: project.url,
        icon: project.icon,
      })),
  ]

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher
          teams={teams}
          addHref={canManageCompany ? "/dashboard/team" : "/contact"}
        />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} links={links} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
