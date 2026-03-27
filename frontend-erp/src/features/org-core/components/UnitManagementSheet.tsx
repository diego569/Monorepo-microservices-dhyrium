"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useUnitMembersQuery } from "@/features/org-core/api"
import { useOrgStore } from "@/features/org-core/store/org-store"
import type { ErpUser, Membership, MembershipRole, OrganizationalUnit } from "@/features/org-core/types"
import { getPreferredRoleLabel, getUserFullName } from "@/features/org-core/utils/people"

interface UnitManagementSheetProps {
  unit: OrganizationalUnit | null
  erpUsers: ErpUser[]
  onAssignMember: (payload: {
    userId: number
    role: MembershipRole
    isPrimary: boolean
    startDate: string
    endDate: string | null
  }) => Promise<void>
  onUpdateMembership: (payload: {
    membershipId: string
    role?: MembershipRole
    isPrimary?: boolean
    startDate?: string
    endDate?: string | null
  }) => Promise<void>
  onDeleteMembership: (membership: Membership) => Promise<void>
  isAssigning: boolean
  isUpdatingMembership: boolean
  isDeletingMembership: boolean
}

function formatDateRange(startDate: string, endDate: string | null): string {
  const start = new Date(startDate).toLocaleDateString("es-PE")
  const end = endDate ? new Date(endDate).toLocaleDateString("es-PE") : "Actual"
  return `${start} - ${end}`
}

export function UnitManagementSheet({
  unit,
  erpUsers,
  onAssignMember,
  onUpdateMembership,
  onDeleteMembership,
  isAssigning,
  isUpdatingMembership,
  isDeletingMembership,
}: UnitManagementSheetProps) {
  const selectedUnitId = useOrgStore((state) => state.selectedUnitId)
  const setSelectedUnitId = useOrgStore((state) => state.setSelectedUnitId)
  const unitMembersQuery = useUnitMembersQuery(selectedUnitId ?? "")
  const [userId, setUserId] = useState<string>("")
  const [role, setRole] = useState<MembershipRole>("APOYO")
  const [startDate, setStartDate] = useState<string>(() => new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState<string>("")
  const [isPrimary, setIsPrimary] = useState(false)
  const [assignError, setAssignError] = useState<string | null>(null)
  const [editMembership, setEditMembership] = useState<Membership | null>(null)
  const [deleteMembershipCandidate, setDeleteMembershipCandidate] = useState<Membership | null>(null)
  const [editRole, setEditRole] = useState<MembershipRole>("APOYO")
  const [editStartDate, setEditStartDate] = useState<string>("")
  const [editEndDate, setEditEndDate] = useState<string>("")
  const [editIsPrimary, setEditIsPrimary] = useState(false)
  const [membershipActionError, setMembershipActionError] = useState<string | null>(null)

  const erpUsersById = useMemo(() => {
    return new Map(erpUsers.map((erpUser) => [erpUser.id, erpUser] as const))
  }, [erpUsers])

  const memberships = unitMembersQuery.data ?? []

  const toInputDate = (value: string | null): string => {
    if (!value) {
      return ""
    }
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
      return ""
    }
    return date.toISOString().slice(0, 10)
  }

  const openEditMembershipDialog = (membership: Membership) => {
    setMembershipActionError(null)
    setEditMembership(membership)
    setEditRole(membership.role)
    setEditStartDate(toInputDate(membership.startDate))
    setEditEndDate(toInputDate(membership.endDate))
    setEditIsPrimary(Boolean(membership.isPrimary))
  }

  const submitEditMembership = async () => {
    if (!editMembership) {
      return
    }

    try {
      setMembershipActionError(null)
      await onUpdateMembership({
        membershipId: editMembership.id,
        role: editRole,
        isPrimary: editIsPrimary,
        startDate: editStartDate ? new Date(`${editStartDate}T00:00:00`).toISOString() : undefined,
        endDate: editEndDate ? new Date(`${editEndDate}T23:59:59`).toISOString() : null,
      })
      setEditMembership(null)
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo actualizar la membresia."
      setMembershipActionError(message)
    }
  }

  const submitDeleteMembership = async () => {
    if (!deleteMembershipCandidate) {
      return
    }

    try {
      setMembershipActionError(null)
      await onDeleteMembership(deleteMembershipCandidate)
      setDeleteMembershipCandidate(null)
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo finalizar la membresia."
      setMembershipActionError(message)
    }
  }

  const submitAssign = async () => {
    const parsedUserId = Number(userId)
    if (!selectedUnitId || !parsedUserId) {
      setAssignError("Seleccione un usuario valido para asignar.")
      return
    }

    try {
      setAssignError(null)
      await onAssignMember({
        userId: parsedUserId,
        role,
        isPrimary,
        startDate: new Date(`${startDate}T00:00:00`).toISOString(),
        endDate: endDate ? new Date(`${endDate}T23:59:59`).toISOString() : null,
      })
      setUserId("")
      setEndDate("")
      setIsPrimary(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo asignar el usuario."
      setAssignError(message)
    }
  }

  return (
    <Sheet open={Boolean(selectedUnitId)} onOpenChange={(open) => !open && setSelectedUnitId(null)}>
      <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-xl">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle>{unit?.name ?? "Unidad"}</SheetTitle>
          <SheetDescription>
            Gestion de miembros, roles y asignaciones temporales para soporte matricial.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 px-6 py-5">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Tipo de unidad</p>
            <Badge className="mt-2 bg-secondary/20 text-secondary">{unit?.type ?? "N/A"}</Badge>
          </div>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-card-foreground">Memberships</h3>

            {unitMembersQuery.isLoading ? (
              <p className="text-sm text-muted-foreground">Cargando membresias...</p>
            ) : null}

            {!unitMembersQuery.isLoading && (unitMembersQuery.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-muted-foreground">No hay membresias para esta unidad.</p>
            ) : null}

            {memberships.map((membership) => {
              const user = erpUsersById.get(membership.userId)
              const fullName = getUserFullName(user) || membership.userName || `Usuario ${membership.userId}`
              const roleLabel = unit
                ? getPreferredRoleLabel(membership, unit.type, user)
                : membership.role

              return (
              <div key={membership.id} className="rounded-lg border border-border bg-background p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-card-foreground">{fullName}</p>
                    <p className="text-xs text-muted-foreground">{roleLabel}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{membership.role}</Badge>
                    {membership.isPrimary ? <Badge variant="outline">Responsable</Badge> : null}
                    <Badge variant={membership.isActive ? "secondary" : "outline"}>
                      {membership.isActive ? "Activo" : "Finalizado"}
                    </Badge>
                  </div>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Rango: {formatDateRange(membership.startDate, membership.endDate)}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openEditMembershipDialog(membership)}
                    disabled={isUpdatingMembership || isDeletingMembership}
                  >
                    Editar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setMembershipActionError(null)
                      setDeleteMembershipCandidate(membership)
                    }}
                    disabled={isUpdatingMembership || isDeletingMembership}
                  >
                    Finalizar
                  </Button>
                </div>
              </div>
              )
            })}
          </section>

          <section className="space-y-3 rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-semibold text-card-foreground">Asignar Persona desde Directorio</h3>
            <div className="grid gap-3">
              <label className="text-xs text-muted-foreground">Usuario</label>
              <select
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
              >
                <option value="">Seleccione un usuario</option>
                {erpUsers.map((user) => (
                  <option key={user.id} value={String(user.id)}>
                    {user.profile.firstName} {user.profile.lastName} ({user.id})
                  </option>
                ))}
              </select>

              <label className="text-xs text-muted-foreground">Rol</label>
              <select
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={role}
                onChange={(event) => setRole(event.target.value as MembershipRole)}
              >
                <option value="GERENTE">GERENTE</option>
                <option value="JEFE">JEFE</option>
                <option value="COORDINADOR">COORDINADOR</option>
                <option value="ESPECIALISTA">ESPECIALISTA</option>
                <option value="ASISTENTE">ASISTENTE</option>
                <option value="APOYO">APOYO</option>
              </select>

              <label className="text-xs text-muted-foreground">Fecha de inicio</label>
              <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />

              <label className="text-xs text-muted-foreground">Fecha de fin (opcional)</label>
              <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />

              <label className="flex items-center gap-2 text-sm text-card-foreground">
                <input
                  type="checkbox"
                  checked={isPrimary}
                  onChange={(event) => setIsPrimary(event.target.checked)}
                />
                Responsable asignado
              </label>

              <Button onClick={submitAssign} disabled={isAssigning}>
                {isAssigning ? "Asignando..." : "Asignar a unidad"}
              </Button>
              {assignError ? <p className="text-sm text-destructive">{assignError}</p> : null}
            </div>
          </section>
        </div>
      </SheetContent>

      <Dialog open={Boolean(editMembership)} onOpenChange={(open) => !open && setEditMembership(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar membresia</DialogTitle>
            <DialogDescription>Actualiza rol, fechas y tipo de asignacion.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-3">
            <label className="text-xs text-muted-foreground">Rol</label>
            <select
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              value={editRole}
              onChange={(event) => setEditRole(event.target.value as MembershipRole)}
            >
              <option value="GERENTE">GERENTE</option>
              <option value="JEFE">JEFE</option>
              <option value="COORDINADOR">COORDINADOR</option>
              <option value="ESPECIALISTA">ESPECIALISTA</option>
              <option value="ASISTENTE">ASISTENTE</option>
              <option value="APOYO">APOYO</option>
            </select>

            <label className="text-xs text-muted-foreground">Fecha de inicio</label>
            <Input type="date" value={editStartDate} onChange={(event) => setEditStartDate(event.target.value)} />

            <label className="text-xs text-muted-foreground">Fecha de fin</label>
            <Input type="date" value={editEndDate} onChange={(event) => setEditEndDate(event.target.value)} />

            <label className="flex items-center gap-2 text-sm text-card-foreground">
              <input
                type="checkbox"
                checked={editIsPrimary}
                onChange={(event) => setEditIsPrimary(event.target.checked)}
              />
              Responsable asignado
            </label>
          </div>

          {membershipActionError ? <p className="text-sm text-destructive">{membershipActionError}</p> : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMembership(null)} disabled={isUpdatingMembership}>
              Cancelar
            </Button>
            <Button onClick={submitEditMembership} disabled={isUpdatingMembership}>
              {isUpdatingMembership ? "Guardando..." : "Guardar cambios"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleteMembershipCandidate)}
        onOpenChange={(open) => !open && setDeleteMembershipCandidate(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Finalizar membresia</DialogTitle>
            <DialogDescription>
              Esta accion cerrara la asignacion activa de este miembro en la unidad.
            </DialogDescription>
          </DialogHeader>

          {membershipActionError ? <p className="text-sm text-destructive">{membershipActionError}</p> : null}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteMembershipCandidate(null)}
              disabled={isDeletingMembership}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={submitDeleteMembership} disabled={isDeletingMembership}>
              {isDeletingMembership ? "Finalizando..." : "Finalizar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Sheet>
  )
}
