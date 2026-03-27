"use client"

import { useMemo } from "react"
import { OrgNodeCard } from "@/features/org-core/components/OrgNodeCard"
import { useOrgStore } from "@/features/org-core/store/org-store"
import type { ErpUser, Membership, MembershipsByUnit, OrganizationalUnit } from "@/features/org-core/types"
import { getPreferredRoleLabel, getUserFullName } from "@/features/org-core/utils/people"

interface OrgTreeCanvasProps {
  tree: OrganizationalUnit
  membershipsByUnit: MembershipsByUnit
  erpUsers: ErpUser[]
  onNodeAction: (action: "add" | "edit" | "move" | "delete", unitId: string) => void
}

function toTimestamp(value: string): number {
  const timestamp = new Date(value).getTime()
  return Number.isNaN(timestamp) ? 0 : timestamp
}

function findResponsible(unitId: string, membershipsByUnit: MembershipsByUnit) {
  const memberships = (membershipsByUnit[unitId] ?? [])
    .filter((member) => member.isActive)
    .sort((left, right) => toTimestamp(right.startDate) - toTimestamp(left.startDate))

  return memberships.find((member) => Boolean(member.isPrimary)) ?? memberships.find((member) => member.role === "GERENTE") ?? null
}

function OrgTreeBranch({
  unit,
  membershipsByUnit,
  erpUsersById,
  onSelect,
  onNodeAction,
}: {
  unit: OrganizationalUnit
  membershipsByUnit: MembershipsByUnit
  erpUsersById: Map<number, ErpUser>
  onSelect: (unitId: string) => void
  onNodeAction: (action: "add" | "edit" | "move" | "delete", unitId: string) => void
}) {
  const responsible = useMemo(() => findResponsible(unit.id, membershipsByUnit), [membershipsByUnit, unit.id])
  const responsibleUser = responsible ? erpUsersById.get(responsible.userId) : null
  const responsibleName = responsibleUser ? getUserFullName(responsibleUser) : (responsible?.userName ?? null)
  const responsibleRoleLabel =
    responsible ? getPreferredRoleLabel(responsible as Membership, unit.type, responsibleUser ?? null) : null

  return (
    <div className="flex flex-col items-center">
      <OrgNodeCard
        unit={unit}
        responsibleName={responsibleName}
        responsibleRoleLabel={responsibleRoleLabel}
        responsibleIsActive={Boolean(responsible?.isActive)}
        onSelect={onSelect}
        onAction={onNodeAction}
      />

      {unit.children.length > 0 ? (
        <>
          <div className="h-6 w-px bg-border" />
          <div className="flex flex-wrap items-start justify-center gap-6">
            {unit.children.map((child) => (
              <div key={child.id} className="flex flex-col items-center gap-2">
                <div className="h-4 w-px bg-border" />
                <OrgTreeBranch
                  unit={child}
                  membershipsByUnit={membershipsByUnit}
                  erpUsersById={erpUsersById}
                  onSelect={onSelect}
                  onNodeAction={onNodeAction}
                />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}

export function OrgTreeCanvas({ tree, membershipsByUnit, erpUsers, onNodeAction }: OrgTreeCanvasProps) {
  const setSelectedUnitId = useOrgStore((state) => state.setSelectedUnitId)
  const erpUsersById = useMemo(() => {
    return new Map(erpUsers.map((user) => [user.id, user] as const))
  }, [erpUsers])

  return (
    <div className="flex-1 overflow-auto bg-background px-8 py-8">
      <div className="mx-auto flex w-max min-w-full justify-center">
        <OrgTreeBranch
          unit={tree}
          membershipsByUnit={membershipsByUnit}
          erpUsersById={erpUsersById}
          onSelect={setSelectedUnitId}
          onNodeAction={onNodeAction}
        />
      </div>
    </div>
  )
}
