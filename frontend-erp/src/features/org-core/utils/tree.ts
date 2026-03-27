import type { OrganizationalUnit } from "@/features/org-core/types"

export function flattenOrgTree(root: OrganizationalUnit): OrganizationalUnit[] {
  const units: OrganizationalUnit[] = [root]
  root.children.forEach((child) => {
    units.push(...flattenOrgTree(child))
  })
  return units
}

export function collectUnitIds(root: OrganizationalUnit): string[] {
  return flattenOrgTree(root).map((unit) => unit.id)
}

export function findUnitById(root: OrganizationalUnit, unitId: string): OrganizationalUnit | null {
  if (root.id === unitId) {
    return root
  }

  for (const child of root.children) {
    const found = findUnitById(child, unitId)
    if (found) {
      return found
    }
  }

  return null
}
