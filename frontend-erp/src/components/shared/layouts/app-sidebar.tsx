"use client"

import Link from "next/link"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { bottomNavItems, topNavItems } from "@/config/navigation"

export function AppSidebar() {
  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-16 flex-col items-center bg-sidebar py-4">
      <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-accent">
        <svg
          viewBox="0 0 32 32"
          className="h-7 w-7 text-sidebar-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="16" cy="16" r="12" />
          <path d="M16 4a12 12 0 0 1 0 24" strokeDasharray="3 3" />
          <circle cx="16" cy="16" r="5" />
          <line x1="11" y1="16" x2="4" y2="16" />
          <line x1="28" y1="16" x2="21" y2="16" />
          <line x1="16" y1="11" x2="16" y2="4" />
          <line x1="16" y1="28" x2="16" y2="21" />
        </svg>
      </div>

      <nav className="flex flex-1 flex-col items-center gap-1">
        {topNavItems.map((item) => (
          <Tooltip key={item.label}>
            <TooltipTrigger asChild>
              <Link
                href={item.href}
                className={`group flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                  item.active
                    ? "bg-sidebar-accent text-sidebar-foreground"
                    : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                }`}
                aria-label={item.label}
              >
                <item.icon className="h-5 w-5" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        ))}
      </nav>

      <div className="flex flex-col items-center gap-1 pb-2">
        {bottomNavItems.map((item) => (
          <Tooltip key={item.label}>
            <TooltipTrigger asChild>
              <Link
                href={item.href}
                className="group flex h-10 w-10 items-center justify-center rounded-lg text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                aria-label={item.label}
              >
                <item.icon className="h-5 w-5" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </aside>
  )
}
