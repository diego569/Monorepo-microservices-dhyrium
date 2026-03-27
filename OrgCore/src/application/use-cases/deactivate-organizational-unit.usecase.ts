import { IOrgUnitRepository } from "../../domain/interfaces/org-unit-repository";

export class DeactivateOrganizationalUnitUseCase {
  constructor(private readonly orgRepo: IOrgUnitRepository) {}

  async execute(unitId: string): Promise<void> {
    const root = await this.orgRepo.findById(unitId);
    if (!root) {
      throw new Error("Organizational unit not found");
    }

    await this.deactivateTree(root.id);
  }

  private async deactivateTree(unitId: string): Promise<void> {
    const unit = await this.orgRepo.findById(unitId);
    if (!unit) {
      return;
    }

    const children = await this.orgRepo.findChildren(unit.id);
    for (const child of children) {
      await this.deactivateTree(child.id);
    }

    unit.deactivate();
    await this.orgRepo.update(unit);
  }
}
