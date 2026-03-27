"use client"

import { useMemo, useState } from "react"
import {
  useDirectoryMembersQuery,
  useErpUsersQuery,
  useMutateUnit,
  useOrgTreeQuery,
} from "@/features/org-core/api"
import { DirectoryTable } from "@/features/org-core/components/DirectoryTable"
import { OrgToolbar } from "@/features/org-core/components/OrgToolbar"
import { OrgTreeCanvas } from "@/features/org-core/components/OrgTreeCanvas"
import {
  type UnitActionDialogState,
  UnitActionDialogs,
} from "@/features/org-core/components/UnitActionDialogs"
import { UnitManagementSheet } from "@/features/org-core/components/UnitManagementSheet"
import { useOrgStore } from "@/features/org-core/store/org-store"
import { sampleErpUsers, sampleMembershipsByUnit, sampleOrgTree } from "@/features/org-core/utils/mock-data"
import { buildDirectoryRows } from "@/features/org-core/utils/directory"
import { collectUnitIds, findUnitById, flattenOrgTree } from "@/features/org-core/utils/tree"
import type {
  Membership,
  MembershipRole,
  OrganizationalUnitType,
  UpdateMembershipPayload,
} from "@/features/org-core/types"

const USE_ORG_MOCKS = process.env.NEXT_PUBLIC_USE_ORG_MOCKS === "true"

function formatAsOfDate(date: Date | null): string | undefined {
  if (!date) {
    return undefined
  }
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, "0")
  const day = `${date.getDate()}`.padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function OrgDashboard() {
  const viewMode = useOrgStore((state) => state.viewMode)
  const selectedUnitId = useOrgStore((state) => state.selectedUnitId)
  const historicalDate = useOrgStore((state) => state.historicalDate)
  const setSelectedUnitId = useOrgStore((state) => state.setSelectedUnitId)

  const asOfDate = formatAsOfDate(historicalDate)
  const orgTreeQuery = useOrgTreeQuery(asOfDate)

  const tree = orgTreeQuery.data ?? sampleOrgTree
  const unitIds = useMemo(() => collectUnitIds(tree), [tree])

  const directoryMembersQuery = useDirectoryMembersQuery(unitIds, asOfDate)
  const erpUsersQuery = useErpUsersQuery()
  const membershipsByUnit = USE_ORG_MOCKS
    ? (Object.values(directoryMembersQuery.membershipsByUnit).some((items) => items.length > 0)
      ? directoryMembersQuery.membershipsByUnit
      : sampleMembershipsByUnit)
    : directoryMembersQuery.membershipsByUnit
  const erpUsers = USE_ORG_MOCKS ? erpUsersQuery.data ?? sampleErpUsers : erpUsersQuery.data ?? []

  const selectedUnit = selectedUnitId ? findUnitById(tree, selectedUnitId) : null
  const allUnits = useMemo(() => flattenOrgTree(tree), [tree])
  const directoryRows = useMemo(
    () => buildDirectoryRows(allUnits, membershipsByUnit, erpUsers),
    [allUnits, membershipsByUnit, erpUsers],
  )

  const unitMutations = useMutateUnit()
  const [unitActionState, setUnitActionState] = useState<UnitActionDialogState>(null)

  const handleNodeAction = async (
    action: "add" | "edit" | "move" | "delete",
    unitId: string,
  ): Promise<void> => {
    setSelectedUnitId(unitId)
    setUnitActionState({ type: action, unitId })
  }

  const handleAssignMember = async (payload: {
    userId: number
    role: MembershipRole
    isPrimary: boolean
    startDate: string
    endDate: string | null
  }) => {
    if (!selectedUnitId) {
      throw new Error("No hay unidad seleccionada.")
    }

    await unitMutations.assignUnitMembership.mutateAsync({
      ...payload,
      unitId: selectedUnitId,
    })
  }

  const handleUpdateMembership = async (payload: Omit<UpdateMembershipPayload, "unitId">) => {
    if (!selectedUnitId) {
      throw new Error("No hay unidad seleccionada.")
    }
    await unitMutations.updateUnitMembership.mutateAsync({
      ...payload,
      unitId: selectedUnitId,
    })
  }

  const handleDeleteMembership = async (membership: Membership) => {
    await unitMutations.deleteUnitMembership.mutateAsync({
      membershipId: membership.id,
      unitId: membership.unitId,
    })
  }

  const handleCreateUnit = async (payload: {
    parentId: string
    name: string
    type: OrganizationalUnitType
  }) => {
    await unitMutations.createUnit.mutateAsync({
      parentId: payload.parentId,
      name: payload.name,
      type: payload.type,
    })
  }

  const handleUpdateUnit = async (payload: {
    unitId: string
    name: string
    type: OrganizationalUnitType
  }) => {
    await unitMutations.updateUnit.mutateAsync(payload)
  }

  const handleMoveUnit = async (payload: { unitId: string; newParentId: string | null }) => {
    await unitMutations.moveUnit.mutateAsync(payload)
  }

  const handleDeleteUnit = async (unitId: string) => {
    await unitMutations.deleteUnit.mutateAsync(unitId)
    if (selectedUnitId === unitId) {
      setSelectedUnitId(null)
    }
  }

  return (
    <section className="flex h-[calc(100vh-73px)] flex-1 flex-col overflow-hidden">
      <OrgToolbar />

      {orgTreeQuery.isError ? (
        <div className="border-b border-[#F59E0B] bg-[#F59E0B]/10 px-6 py-2 text-xs text-[#B45309]">
          Visualizando datos de referencia locales. Verifique `NEXT_PUBLIC_API_BASE_URL`,
          `NEXT_PUBLIC_ORG_ROOT_ID` y que OrgCore este disponible.
        </div>
      ) : null}

      {viewMode === "CHART" ? (
        <OrgTreeCanvas
          tree={tree}
          membershipsByUnit={membershipsByUnit}
          erpUsers={erpUsers}
          onNodeAction={handleNodeAction}
        />
      ) : (
        <DirectoryTable
          rows={directoryRows}
          isLoading={directoryMembersQuery.isLoading || erpUsersQuery.isLoading}
        />
      )}

      <UnitManagementSheet
        unit={selectedUnit}
        erpUsers={erpUsers}
        onAssignMember={handleAssignMember}
        onUpdateMembership={handleUpdateMembership}
        onDeleteMembership={handleDeleteMembership}
        isAssigning={unitMutations.assignUnitMembership.isPending}
        isUpdatingMembership={unitMutations.updateUnitMembership.isPending}
        isDeletingMembership={unitMutations.deleteUnitMembership.isPending}
      />

      <UnitActionDialogs
        tree={tree}
        state={unitActionState}
        onClose={() => setUnitActionState(null)}
        onCreate={handleCreateUnit}
        onUpdate={handleUpdateUnit}
        onMove={handleMoveUnit}
        onDelete={handleDeleteUnit}
        isCreating={unitMutations.createUnit.isPending}
        isUpdating={unitMutations.updateUnit.isPending}
        isMoving={unitMutations.moveUnit.isPending}
        isDeleting={unitMutations.deleteUnit.isPending}
      />
    </section>
  )
}
