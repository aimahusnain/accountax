"use client"

import * as React from "react"
import { useRouter, usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  BookOpen,
  BookmarkPlus,
  Bot,
  Building2,
  Frame,
  LifeBuoy,
  Map,
  PieChart,
  Receipt,
  Settings2,
  SquareTerminal,
  TrendingUp,
  User,
  Users,
} from "lucide-react"

import { canManageUsers, hasPermission, ROLE_LABELS, type Role } from "@/lib/rbac"

import { NavMain } from "@/components/sidebar/nav-main"
import { NavUser } from "@/components/sidebar/nav-user"
import { TeamSwitcher } from "@/components/sidebar/team-switcher"
import ProfileDropdown from "@/components/kokonutui/profile-dropdown"
import { useDashboardTheme } from "@/components/dashboard-theme"
import { toast } from "@/components/ui/toast"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"

// This is sample data.
const data = {
  navMain: [
    {
      title: "Sales",
      url: "#",
      icon: TrendingUp,
      items: [
        {
          title: "Customer List",
          url: "/dashboard/customers",
        },
        {
          title: "Sales & Marketing",
          url: "#",
        },
      ],
    },
    {
      title: "Expense",
      url: "#",
      icon: Receipt,
      items: [
        {
          title: "Supplier List",
          url: "/dashboard/suppliers",
        },
        {
          title: "Expenses",
          url: "#",
        },
      ],
    },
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
          url: "/dashboard/team",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "/dashboard/settings",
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
  const pathname = usePathname()
  const [userBookmarks, setUserBookmarks] = React.useState<
    { id: string; url: string; title: string }[]
  >([])

  React.useEffect(() => {
    let cancelled = false
    fetch("/api/bookmarks")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.bookmarks) setUserBookmarks(data.bookmarks)
      })
      .catch(() => { })
    return () => {
      cancelled = true
    }
  }, [])

  const alreadyBookmarked = userBookmarks.some(
    (b) => b.url === pathname || b.url.startsWith(`${pathname}?`)
  )

  async function bookmarkCurrentPage() {
    const url = `${pathname}${window.location.search}`
    const title = document.title.replace(/\s*[—-]\s*AccounTax\s*$/, "").trim() || pathname
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, title }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      toast.add({
        title: "Could not bookmark page",
        description: data?.error ?? "Try again",
        type: "error",
      })
      return
    }
    setUserBookmarks((current) => [
      data.bookmark,
      ...current.filter((b) => b.url !== data.bookmark.url),
    ])
    toast.add({ title: "Page bookmarked", type: "success" })
  }

  async function removeBookmark(id: string) {
    const res = await fetch(`/api/bookmarks/${id}`, { method: "DELETE" })
    if (!res.ok) {
      toast.add({ title: "Could not remove bookmark", type: "error" })
      return
    }
    setUserBookmarks((current) => current.filter((b) => b.id !== id))
  }

  const links = [
    {
      title: "Chart of Accounts",
      url: "/dashboard/chart-of-accounts",
      icon: BookOpen,
    },
    ...data.projects
      .filter(
        (project) =>
          project.url === "#" && project.name !== "Sales & Marketing"
      )
      .map((project) => ({
        title: project.name,
        url: project.url,
        icon: project.icon,
      })),
  ]
  const bookmarks = userBookmarks.map((b) => ({
    title: b.title,
    url: b.url,
    icon: BookmarkPlus,
    onRemove: () => void removeBookmark(b.id),
  }))

  const navMain = data.navMain.map((item) =>
    item.title === "Settings"
      ? {
        ...item,
        items: item.items?.filter((sub) => {
          if (sub.url === "/dashboard/settings") return canManageCompany
          if (sub.url === "/dashboard/team") return canManageUsers(user.role)
          return true
        }),
      }
      : item
  )

  const bookmarkAction = alreadyBookmarked ? undefined : (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip="Bookmark this page"
        onClick={() => void bookmarkCurrentPage()}
      >
        <BookmarkPlus />
        <span>Bookmark this page</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarAccountMenu
          user={user}
          roleLabel={roleLabel}
          addHref={canManageCompany ? "/dashboard/team" : "/contact"}
        />
      </SidebarHeader>
      <SidebarContent>
        <NavMain
          items={navMain}
          links={links}
          bookmarks={bookmarks}
          bookmarkAction={bookmarkAction}
        />
      </SidebarContent>
      <SidebarFooter>
        <TeamSwitcher
          teams={teams}
          addHref={canManageCompany ? "/dashboard/team" : "/contact"}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function SidebarAccountMenu({
  user,
  roleLabel,
  addHref,
}: {
  user: {
    name: string
    email: string
    avatar?: string | null
  }
  roleLabel: string
  addHref: string
}) {
  const { state } = useSidebar()
  const { dark, toggle } = useDashboardTheme()
  const router = useRouter()

  // The account menu is fixed-width; fall back to the compact user menu
  // when the sidebar is collapsed to icons.
  if (state === "collapsed") {
    return <NavUser user={user} />
  }

  return (
    <ProfileDropdown
      accounts={[
        {
          id: user.email,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          plan: roleLabel,
        },
      ]}
      defaultAccountId={user.email}
      items={[
        {
          label: "Profile settings",
          icon: <User className="size-4" />,
          onSelect: () => router.push("/dashboard/profile"),
        },
        {
          label: "Support",
          icon: <LifeBuoy className="size-4" />,
          onSelect: () => router.push("/dashboard/support"),
        },
      ]}
      theme={dark ? "dark" : "light"}
      onThemeChange={(next) => {
        if ((next === "dark") !== dark) toggle()
      }}
      onAddAccount={() => router.push(addHref)}
      onSignOut={() => signOut({ redirectTo: "/" })}
      className="w-full"
    />
  )
}
