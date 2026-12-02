"use client"

import Link from "next/link"
import { ChevronRight, CirclePlus, List, Mail, X, type LucideIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"

export function NavMain({
  items,
  bookmarks = [],
  links = [],
  bookmarkAction,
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
    icon?: LucideIcon
    onRemove?: () => void
  }[]
  bookmarkAction?: React.ReactNode
  links?: {
    title: string
    url: string
    icon?: LucideIcon
  }[]
}) {
  return (
    <>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <SidebarMenuButton
              tooltip="New Operation"
              className="min-w-8 bg-primary text-primary-foreground duration-200 ease-linear hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"
            >
              <CirclePlus />
              <span>New Operation</span>
            </SidebarMenuButton>
            <Button
              size="icon"
              className="size-8 group-data-[collapsible=icon]:opacity-0"
              variant="outline"
            >
              <List />
              <span className="sr-only">Lists</span>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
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
          <SidebarMenuItem key={`${link.title}-${link.url}`}>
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
      {(bookmarks.length > 0 || bookmarkAction) && (
        <SidebarGroup>
          <SidebarGroupLabel>Bookmarks</SidebarGroupLabel>
          <SidebarMenu>
            {bookmarks.map((bookmark) => (
              <SidebarMenuItem key={bookmark.url}>
                <SidebarMenuButton
                  tooltip={bookmark.title}
                  render={
                    bookmark.url === "#" ? undefined : <Link href={bookmark.url} />
                  }
                  disabled={bookmark.url === "#"}
                >
                  {bookmark.icon && <bookmark.icon />}
                  <span>{bookmark.title}</span>
                </SidebarMenuButton>
                {bookmark.onRemove && (
                  <SidebarMenuAction
                    showOnHover
                    aria-label={`Remove ${bookmark.title} bookmark`}
                    onClick={bookmark.onRemove}
                  >
                    <X />
                  </SidebarMenuAction>
                )}
              </SidebarMenuItem>
            ))}
            {bookmarkAction}
          </SidebarMenu>
        </SidebarGroup>
      )}
    </>
  )
}
