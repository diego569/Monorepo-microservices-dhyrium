import type {
  DirectoryRow,
  ErpUser,
  MembershipRole,
  MembershipsByUnit,
  OrganizationalUnit,
} from "@/features/org-core/types"

export function buildDirectoryRows(
  units: OrganizationalUnit[],
  membershipsByUnit: MembershipsByUnit,
  erpUsers: ErpUser[],
): DirectoryRow[] {
  const unitNameById = new Map(units.map((unit) => [unit.id, unit.name]))
  const erpUserById = new Map(erpUsers.map((user) => [user.id, user]))
  const rows = new Map<number, DirectoryRow>()

  Object.entries(membershipsByUnit).forEach(([unitId, memberships]) => {
    memberships.forEach((membership) => {
      const erpUser = erpUserById.get(membership.userId)
      const row = rows.get(membership.userId) ?? {
        email: erpUser?.email ?? null,
        userId: membership.userId,
        userName: erpUser
          ? `${erpUser.profile.firstName} ${erpUser.profile.lastName}`
          : membership.userName ?? `Usuario ${membership.userId}`,
        userType: erpUser?.userType ?? null,
        officeNames: erpUser?.offices.map((item) => item.office.name) ?? [],
        primaryUnits: [],
        secondaryUnits: [],
        roles: [],
      }

      const unitName = unitNameById.get(unitId) ?? unitId
      if (membership.isPrimary) {
        if (!row.primaryUnits.includes(unitName)) {
          row.primaryUnits.push(unitName)
        }
      } else if (!row.secondaryUnits.includes(unitName)) {
        row.secondaryUnits.push(unitName)
      }

      if (!row.roles.includes(membership.role as MembershipRole)) {
        row.roles.push(membership.role as MembershipRole)
      }

      rows.set(membership.userId, row)
    })
  })

  // Ensure active ERP users are visible in Directory even without org memberships yet.
  erpUsers.forEach((erpUser) => {
    if (rows.has(erpUser.id)) {
      return
    }

    rows.set(erpUser.id, {
      userId: erpUser.id,
      userName: `${erpUser.profile.firstName} ${erpUser.profile.lastName}`,
      email: erpUser.email ?? null,
      userType: erpUser.userType ?? null,
      officeNames: erpUser.offices.map((item) => item.office.name),
      primaryUnits: [],
      secondaryUnits: [],
      roles: [],
    })
  })

  return [...rows.values()].sort((a, b) => a.userId - b.userId)
}
