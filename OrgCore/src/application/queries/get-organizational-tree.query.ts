import { IOrgUnitRepository } from "../../domain/interfaces/org-unit-repository";
import { OrganizationalUnit } from "../../domain/entities/organizational-unit";

export type OrgUnitTreeNode = {
  unit: OrganizationalUnit;
  children: OrgUnitTreeNode[];
};

export class GetOrganizationalTreeQuery {
  constructor(private readonly orgRepo: IOrgUnitRepository) {}

  async execute(rootId: string): Promise<OrgUnitTreeNode> {
    const root = await this.orgRepo.findById(rootId);
    if (!root) {
      throw new Error("Root unit not found");
    }

    const build = async (unit: OrganizationalUnit): Promise<OrgUnitTreeNode> => {
      const children = await this.orgRepo.findChildren(unit.id);
      const nodes = await Promise.all(children.map((child) => build(child)));
      return { unit, children: nodes };
    };

    return build(root);
  }
}
