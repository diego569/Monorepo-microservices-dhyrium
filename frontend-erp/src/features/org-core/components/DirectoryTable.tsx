"use client"

import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { DirectoryRow } from "@/features/org-core/types"

interface DirectoryTableProps {
  rows: DirectoryRow[]
  isLoading?: boolean
}

export function DirectoryTable({ rows, isLoading }: DirectoryTableProps) {
  return (
    <div className="flex-1 overflow-auto px-6 py-6">
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="mb-4 text-base font-semibold text-card-foreground">Directorio de Empleados</h3>

        {isLoading ? <p className="mb-3 text-sm text-muted-foreground">Cargando directorio...</p> : null}

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Empleado</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Unidad Primaria</TableHead>
              <TableHead>Unidades Secundarias</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.userId}>
                <TableCell>
                  <div>
                    <p className="text-sm font-medium text-card-foreground">{row.userName}</p>
                    <p className="text-xs text-muted-foreground">ID: {row.userId}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {row.roles.map((role) => (
                      <Badge key={role} variant="outline">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {row.primaryUnits.length === 0 ? (
                      <span className="text-xs text-muted-foreground">-</span>
                    ) : (
                      row.primaryUnits.map((unit) => (
                        <Badge key={`${row.userId}-p-${unit}`} className="bg-secondary/20 text-secondary">
                          {unit}
                        </Badge>
                      ))
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {row.secondaryUnits.length === 0 ? (
                      <span className="text-xs text-muted-foreground">-</span>
                    ) : (
                      row.secondaryUnits.map((unit) => (
                        <Badge key={`${row.userId}-s-${unit}`} variant="secondary">
                          {unit}
                        </Badge>
                      ))
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
