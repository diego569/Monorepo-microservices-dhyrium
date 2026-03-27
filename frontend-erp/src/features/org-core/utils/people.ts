import type {
  ErpUser,
  Membership,
  MembershipDisplayRole,
  MembershipRole,
  OrganizationalUnitType,
} from "@/features/org-core/types"

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

export function getUserFullName(user: ErpUser | null | undefined): string {
  if (!user) {
    return ""
  }
  return `${user.profile.firstName} ${user.profile.lastName}`.trim()
}

export function getInitials(name: string): string {
  const parts = name.split(" ").filter(Boolean)
  if (parts.length === 0) {
    return "--"
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function getDisplayRoleForMembership(
  role: MembershipRole,
  unitType: OrganizationalUnitType,
): MembershipDisplayRole {
  if (role === "GERENTE" && unitType === "GERENCIA") {
    return "GERENTE_GENERAL"
  }
  return role
}

export function formatDisplayRole(role: MembershipDisplayRole): string {
  if (role === "GERENTE_GENERAL") {
    return "Gerente General"
  }
  return titleCase(role.replaceAll("_", " "))
}

export function getPreferredRoleLabel(
  membership: Membership,
  unitType: OrganizationalUnitType,
  user: ErpUser | null | undefined,
): string {
  const description = user?.profile.description?.trim()
  if (description) {
    return titleCase(description)
  }
  return formatDisplayRole(getDisplayRoleForMembership(membership.role, unitType))
}
