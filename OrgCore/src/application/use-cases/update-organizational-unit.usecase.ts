import { IOrgUnitRepository } from "../../domain/interfaces/org-unit-repository";
import { UpdateOrganizationalUnitDto } from "../dto/create-organizational-unit.dto";

export class UpdateOrganizationalUnitUseCase {
  constructor(private readonly orgRepo: IOrgUnitRepository) {}

  async execute(unitId: string, dto: UpdateOrganizationalUnitDto) {
    const unit = await this.orgRepo.findById(unitId);
    if (!unit) {
      throw new Error("Organizational unit not found");
    }

    if (dto.name !== undefined) {
      unit.rename(dto.name);
    }

    if (dto.type !== undefined) {
      unit.setType(dto.type);
    }

    if (dto.codemap !== undefined) {
      unit.setCodemap(dto.codemap);
    }

    return this.orgRepo.update(unit);
  }
}
