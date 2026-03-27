import { appTitle, currentUser } from "@/config/navigation"
import { AppSwitcher } from "@/components/shared/layouts/app-switcher"

export function DashboardHeader() {
  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-8 py-4">
      <div>
        <h1 className="text-sm font-medium text-muted-foreground">{appTitle}</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {currentUser.initials}
          </div>
          <span className="text-sm font-medium text-card-foreground">{currentUser.name}</span>
        </div>
        <div className="h-5 w-px bg-border" />
        <AppSwitcher />
      </div>
    </header>
  )
}
