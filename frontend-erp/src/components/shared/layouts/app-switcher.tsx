"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { quickApps, appSwitcherIcon as AppSwitcherIcon } from "@/config/navigation"

export function AppSwitcher() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 border-border bg-card text-card-foreground hover:border-secondary hover:text-secondary"
          aria-label="Cambiar aplicacion"
        >
          <AppSwitcherIcon className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-3">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Acceso rapido
        </p>
        <div className="grid grid-cols-2 gap-2">
          {quickApps.map((app) => {
            const content = (
              <>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${app.bgClassName} transition-transform group-hover:scale-110`}
                >
                  <app.icon className={`h-5 w-5 ${app.colorClassName}`} />
                </div>
                <span className="text-center text-xs font-medium text-card-foreground">{app.title}</span>
                {app.badge ? (
                  <Badge
                    variant={app.badge === "Legacy" ? "outline" : "secondary"}
                    className={
                      app.badge === "Legacy"
                        ? "border-[#6B7280]/50 bg-[#6B7280]/10 px-1.5 py-0 text-[10px] text-[#6B7280]"
                        : "bg-secondary/20 px-1.5 py-0 text-[10px] text-secondary"
                    }
                  >
                    {app.badge}
                  </Badge>
                ) : null}
              </>
            )

            if (app.isExternal) {
              return (
                <a
                  key={app.title}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-2 rounded-lg p-3 transition-colors hover:bg-muted"
                >
                  {content}
                </a>
              )
            }

            return (
              <Link
                key={app.title}
                href={app.href}
                className="group flex flex-col items-center gap-2 rounded-lg p-3 transition-colors hover:bg-muted"
              >
                {content}
              </Link>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}
