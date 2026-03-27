"use client"

import type { ReactNode } from "react"
import { AppSidebar } from "@/components/shared/layouts/app-sidebar"
import { DashboardHeader } from "@/components/shared/layouts/dashboard-header"

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <div className="ml-16 flex min-h-screen flex-1 flex-col">
        <DashboardHeader />
        {children}
      </div>
    </div>
  )
}
