import { OrganizationalUnit } from "../entities/organizational-unit";

export class OrgHierarchyService {
  static validateNoSelfParent(unit: OrganizationalUnit): void {
    if (unit.parentId && unit.parentId === unit.id) {
      throw new Error("parentId cannot be the same as id");
    }
  }
}
