"use client"

import { MoreVertical } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { OrganizationalUnit } from "@/features/org-core/types"
import { getInitials } from "@/features/org-core/utils/people"

interface OrgNodeCardProps {
  unit: OrganizationalUnit
  responsibleName: string | null
  responsibleRoleLabel: string | null
  responsibleIsActive: boolean
  onSelect: (unitId: string) => void
  onAction: (action: "add" | "edit" | "move" | "delete", unitId: string) => void
}

const typeStyles: Record<OrganizationalUnit["type"], string> = {
  GERENCIA: "bg-[#10B981]/10 text-[#10B981]",
  OFICINA: "bg-[#0EA5E9]/10 text-[#0EA5E9]",
  GRUPO: "bg-[#F59E0B]/10 text-[#F59E0B]",
  ESPECIALIDAD: "bg-[#8B5CF6]/10 text-[#8B5CF6]",
  COMITE_TEMPORAL: "bg-[#EF4444]/10 text-[#EF4444]",
}

function responsibleInitials(responsibleName: string | null): string {
  if (!responsibleName) {
    return "--"
  }
  return getInitials(responsibleName)
}

export function OrgNodeCard({
  unit,
  responsibleName,
  responsibleRoleLabel,
  responsibleIsActive,
  onSelect,
  onAction,
}: OrgNodeCardProps) {
  return (
    <Card
      className="w-[280px] cursor-pointer border-border bg-card p-4 transition-all hover:border-secondary hover:shadow-md"
      onClick={() => onSelect(unit.id)}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <Badge className={typeStyles[unit.type]}>{unit.type}</Badge>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(event) => event.stopPropagation()}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={() => onAction("add", unit.id)}>Add Sub-Unit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction("edit", unit.id)}>Edit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction("move", unit.id)}>Move</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction("delete", unit.id)} className="text-destructive">
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <h3 className="text-sm font-semibold text-card-foreground">{unit.name}</h3>

      <div className="mt-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {responsibleInitials(responsibleName)}
        </div>
        <div>
          <p className="text-xs font-medium text-card-foreground">{responsibleName ?? "Sin responsable asignado"}</p>
          <p className="text-[11px] text-muted-foreground">
            {responsibleRoleLabel ?? (responsibleIsActive ? "Activo" : "Sin asignacion")}
          </p>
        </div>
      </div>
    </Card>
  )
}
