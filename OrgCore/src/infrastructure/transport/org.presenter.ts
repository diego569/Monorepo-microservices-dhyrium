import { OrgUnitTreeNode } from "../../application/queries/get-organizational-tree.query";
import { Membership } from "../../domain/entities/membership";
import { OrganizationalUnit } from "../../domain/entities/organizational-unit";

export type OrganizationalUnitResponse = {
  id: string;
  name: string;
  codemap: string | null;
  type: string;
  parentId: string | null;
  isActive: boolean;
};

export type OrganizationalTreeResponse = OrganizationalUnitResponse & {
  children: OrganizationalTreeResponse[];
};

export type MembershipResponse = {
  id: string;
  userId: number;
  unitId: string;
  role: string;
  isPrimary: boolean;
  startDate: string;
  endDate: string | null;
  isActive: boolean;
};

export function presentOrganizationalUnit(unit: OrganizationalUnit): OrganizationalUnitResponse {
  return {
    id: unit.id,
    name: unit.name,
    codemap: unit.codemap,
    type: unit.type,
    parentId: unit.parentId,
    isActive: unit.isActive,
  };
}

export function presentOrganizationalTree(node: OrgUnitTreeNode): OrganizationalTreeResponse {
  return {
    ...presentOrganizationalUnit(node.unit),
    children: node.children.map((child) => presentOrganizationalTree(child)),
  };
}

export function presentMembership(membership: Membership, asOfDate = new Date()): MembershipResponse {
  const startsBeforeOrAt = membership.startDate.getTime() <= asOfDate.getTime();
  const hasNoEnd = membership.endDate === null;
  const endsAfterOrAt = hasNoEnd || (membership.endDate as Date).getTime() >= asOfDate.getTime();

  return {
    id: membership.id,
    userId: membership.userId,
    unitId: membership.unitId,
    role: membership.role,
    isPrimary: membership.isPrimary,
    startDate: membership.startDate.toISOString(),
    endDate: membership.endDate ? membership.endDate.toISOString() : null,
    isActive: startsBeforeOrAt && endsAfterOrAt,
  };
}
