"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { OrganizationalUnit, OrganizationalUnitType } from "@/features/org-core/types"
import { findUnitById } from "@/features/org-core/utils/tree"

type UnitActionType = "add" | "edit" | "move" | "delete"

export type UnitActionDialogState = {
  type: UnitActionType
  unitId: string
} | null

interface UnitActionDialogsProps {
  tree: OrganizationalUnit
  state: UnitActionDialogState
  onClose: () => void
  onCreate: (payload: {
    parentId: string
    name: string
    type: OrganizationalUnitType
  }) => Promise<void>
  onUpdate: (payload: {
    unitId: string
    name: string
    type: OrganizationalUnitType
  }) => Promise<void>
  onMove: (payload: { unitId: string; newParentId: string | null }) => Promise<void>
  onDelete: (unitId: string) => Promise<void>
  isCreating: boolean
  isUpdating: boolean
  isMoving: boolean
  isDeleting: boolean
}

const unitTypes: OrganizationalUnitType[] = [
  "GERENCIA",
  "OFICINA",
  "GRUPO",
  "ESPECIALIDAD",
  "COMITE_TEMPORAL",
]

function collectDescendantIds(unit: OrganizationalUnit): string[] {
  return unit.children.flatMap((child) => [child.id, ...collectDescendantIds(child)])
}

function flattenUnits(root: OrganizationalUnit): OrganizationalUnit[] {
  return [root, ...root.children.flatMap((child) => flattenUnits(child))]
}

export function UnitActionDialogs({
  tree,
  state,
  onClose,
  onCreate,
  onUpdate,
  onMove,
  onDelete,
  isCreating,
  isUpdating,
  isMoving,
  isDeleting,
}: UnitActionDialogsProps) {
  const currentUnit = state ? findUnitById(tree, state.unitId) : null
  const [name, setName] = useState("")
  const [type, setType] = useState<OrganizationalUnitType>("GRUPO")
  const [newParentId, setNewParentId] = useState<string>("")
  const [error, setError] = useState<string | null>(null)

  const moveTargets = useMemo(() => {
    if (!currentUnit) {
      return flattenUnits(tree)
    }
    const excluded = new Set([currentUnit.id, ...collectDescendantIds(currentUnit)])
    return flattenUnits(tree).filter((unit) => !excluded.has(unit.id))
  }, [currentUnit, tree])

  useEffect(() => {
    if (!state) {
      setError(null)
      return
    }

    const selected = findUnitById(tree, state.unitId)
    setName(selected?.name ?? "")
    setType(selected?.type ?? "GRUPO")
    setNewParentId(selected?.parentId ?? "")
    setError(null)
  }, [state, tree])

  const open = Boolean(state)
  if (!state || !currentUnit) {
    return (
      <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Unidad no disponible</DialogTitle>
            <DialogDescription>Seleccione otra unidad e intente nuevamente.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={onClose}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  const handleSubmit = async () => {
    try {
      setError(null)
      if (state.type === "add") {
        if (!name.trim()) {
          setError("El nombre de la unidad es obligatorio.")
          return
        }
        await onCreate({ parentId: currentUnit.id, name: name.trim(), type })
      }

      if (state.type === "edit") {
        if (!name.trim()) {
          setError("El nombre de la unidad es obligatorio.")
          return
        }
        await onUpdate({ unitId: currentUnit.id, name: name.trim(), type })
      }

      if (state.type === "move") {
        await onMove({ unitId: currentUnit.id, newParentId: newParentId || null })
      }

      if (state.type === "delete") {
        await onDelete(currentUnit.id)
      }

      onClose()
    } catch (submissionError) {
      const message =
        submissionError instanceof Error
          ? submissionError.message
          : "No se pudo completar la operación."
      setError(message)
    }
  }

  const isPending = isCreating || isUpdating || isMoving || isDeleting

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {state.type === "add" && "Agregar Sub-Unidad"}
            {state.type === "edit" && "Editar Unidad"}
            {state.type === "move" && "Mover Unidad"}
            {state.type === "delete" && "Eliminar Unidad"}
          </DialogTitle>
          <DialogDescription>
            {state.type === "add" && `Crear una nueva unidad bajo "${currentUnit.name}".`}
            {state.type === "edit" && `Actualizar los datos de "${currentUnit.name}".`}
            {state.type === "move" && `Seleccionar nuevo padre para "${currentUnit.name}".`}
            {state.type === "delete" &&
              `La unidad "${currentUnit.name}" y sus sub-unidades activas se desactivarán.`}
          </DialogDescription>
        </DialogHeader>

        {state.type === "add" || state.type === "edit" ? (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground" htmlFor="unit-name">
                Nombre
              </label>
              <Input
                id="unit-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ej: Oficina de Innovación"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground" htmlFor="unit-type">
                Tipo
              </label>
              <select
                id="unit-type"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={type}
                onChange={(event) => setType(event.target.value as OrganizationalUnitType)}
              >
                {unitTypes.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : null}

        {state.type === "move" ? (
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground" htmlFor="unit-parent">
              Nuevo padre
            </label>
            <select
              id="unit-parent"
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={newParentId}
              onChange={(event) => setNewParentId(event.target.value)}
            >
              <option value="">(Convertir en raíz)</option>
              {moveTargets.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} ({option.type})
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            variant={state.type === "delete" ? "destructive" : "default"}
          >
            {isPending ? "Procesando..." : "Confirmar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
