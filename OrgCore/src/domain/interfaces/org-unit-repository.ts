import { OrganizationalUnit } from "../entities/organizational-unit";

export interface IOrgUnitRepository {
  create(unit: OrganizationalUnit): Promise<OrganizationalUnit>;
  update(unit: OrganizationalUnit): Promise<OrganizationalUnit>;
  findById(id: string): Promise<OrganizationalUnit | null>;
  findChildren(parentId: string): Promise<OrganizationalUnit[]>;
}
