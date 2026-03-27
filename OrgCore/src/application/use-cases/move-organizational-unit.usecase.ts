import { IOrgUnitRepository } from "../../domain/interfaces/org-unit-repository";
import { MoveOrganizationalUnitDto } from "../dto/move-organizational-unit.dto";

export class MoveOrganizationalUnitUseCase {
  constructor(private readonly orgRepo: IOrgUnitRepository) {}

  async execute(dto: MoveOrganizationalUnitDto): Promise<void> {
    const unit = await this.orgRepo.findById(dto.unitId);
    if (!unit) {
      throw new Error("Organizational unit not found");
    }

    unit.setParent(dto.newParentId);

    await this.orgRepo.update(unit);
  }
}
