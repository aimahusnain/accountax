"use client"

import Link from "next/link"
import { ChevronRight, type LucideIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export function NavMain({
  items,
  bookmarks = [],
  links = [],
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
  bookmarks?: {
    title: string
    url: string
  }[]
  links?: {
    title: string
    url: string
    icon?: LucideIcon
  }[]
}) {
  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel>Your Books</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible
            key={item.title}
            render={<SidebarMenuItem />}
            defaultOpen={item.isActive}
            className="group/collapsible"
          >
            <CollapsibleTrigger
              render={
                <SidebarMenuButton tooltip={item.title} />
              }
            >
              {item.icon && <item.icon />}
              <span>{item.title}</span>
              <ChevronRight className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {item.items?.map((subItem) => (
                  <SidebarMenuSubItem key={subItem.title}>
                    <SidebarMenuSubButton href={subItem.url}>
                      <span>{subItem.title}</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        ))}
        {links.map((link) => (
          <SidebarMenuItem key={link.url}>
            <SidebarMenuButton
              tooltip={link.title}
              render={
                link.url === "#" ? undefined : <Link href={link.url} />
              }
              disabled={link.url === "#"}
            >
              {link.icon && <link.icon />}
              <span>{link.title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      </SidebarGroup>
      {bookmarks.length > 0 && (
        <SidebarGroup>
          <SidebarGroupLabel>Bookmarks</SidebarGroupLabel>
          <SidebarMenu>
            {bookmarks.map((bookmark) => (
              <SidebarMenuItem key={bookmark.title}>
                <SidebarMenuButton
                  tooltip={bookmark.title}
                  render={
                    bookmark.url === "#" ? undefined : <Link href={bookmark.url} />
                  }
                  disabled={bookmark.url === "#"}
                >
                  <span>{bookmark.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      )}
    </>
  )
}
