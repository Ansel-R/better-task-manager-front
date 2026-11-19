"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

const navItems = [
  {
    title: "Boards",
    url: "/boards",
    icon: "/image/boards.svg",
  },
  {
    title: "My Tasks",
    url: "/mytasks",
    icon: "/image/mytasks.svg",
  },
  {
    title: "Settings",
    url: "/settings",
    icon: "/image/settings.svg",
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  return (
    <Sidebar collapsible="icon" {...props} className="border-r border-white/6 bg-dark2">
      <SidebarHeader className="text-white pt-6 pb-4 px-2">
        <div className="flex items-center gap-2 overflow-hidden px-1">
          <Image
            src="/image/taskflow.svg"
            width={32}
            height={32}
            alt="logo"
            className="shrink-0"
          />
          <span
            className={cn(
              "font-semibold tracking-tight transition-opacity duration-200 truncate",
              isCollapsed ? "hidden" : "block"
            )}
          >
            TaskFlow
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="text-white-custom">
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = pathname === item.url
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        "h-10 transition-colors hover:bg-dark3 hover:text-white",
                        isActive && "text-primary hover:text-primary font-medium bg-dark3/50"
                      )}
                    >
                      <Link href={item.url} className="flex items-center gap-3">
                        <Image
                          src={item.icon}
                          width={18}
                          height={18}
                          alt={item.title}
                          className="shrink-0"
                        />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  )
}

