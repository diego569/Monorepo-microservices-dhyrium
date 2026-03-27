"use client"

import { CalendarDays, LayoutList, Network } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useOrgStore, type OrgViewMode } from "@/features/org-core/store/org-store"

function toDateInputValue(date: Date | null): string {
  if (!date) {
    return ""
  }
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, "0")
  const day = `${date.getDate()}`.padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function OrgToolbar() {
  const viewMode = useOrgStore((state) => state.viewMode)
  const historicalDate = useOrgStore((state) => state.historicalDate)
  const setViewMode = useOrgStore((state) => state.setViewMode)
  const setHistoricalDate = useOrgStore((state) => state.setHistoricalDate)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-6 py-4">
      <Tabs
        value={viewMode}
        onValueChange={(value) => setViewMode(value as OrgViewMode)}
        className="gap-0"
      >
        <TabsList className="h-10 bg-muted/60">
          <TabsTrigger value="CHART" className="gap-2 px-4">
            <Network className="h-4 w-4" />
            Organigrama
          </TabsTrigger>
          <TabsTrigger value="DIRECTORY" className="gap-2 px-4">
            <LayoutList className="h-4 w-4" />
            Directorio
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1 text-sm text-muted-foreground md:flex">
          <CalendarDays className="h-4 w-4" />
          <span>View Structure As Of:</span>
        </div>
        <Input
          type="date"
          className="w-[168px]"
          value={toDateInputValue(historicalDate)}
          onChange={(event) => {
            if (!event.target.value) {
              setHistoricalDate(null)
              return
            }
            const nextDate = new Date(`${event.target.value}T00:00:00`)
            setHistoricalDate(Number.isNaN(nextDate.getTime()) ? null : nextDate)
          }}
        />
        <Button variant="outline" size="sm" onClick={() => setHistoricalDate(null)}>
          Hoy
        </Button>
      </div>
    </div>
  )
}
