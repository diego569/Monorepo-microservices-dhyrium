import { randomUUID } from "crypto";
import { OrganizationalUnit } from "../../domain/entities/organizational-unit";
import { UnitType } from "../../domain/enums/unit-type";
import { IOrgUnitRepository } from "../../domain/interfaces/org-unit-repository";
import { OrgHierarchyService } from "../../domain/services/org-hierarchy.service";
import { CreateOrganizationalUnitDto } from "../dto/create-organizational-unit.dto";

export class CreateOrganizationalUnitUseCase {
  constructor(private readonly repo: IOrgUnitRepository) {}

  async execute(dto: CreateOrganizationalUnitDto): Promise<OrganizationalUnit> {
    const unit = new OrganizationalUnit({
      id: randomUUID(),
      name: dto.name,
      codemap: dto.codemap ?? null,
      type: dto.type as UnitType,
      parentId: dto.parentId ?? null,
      isActive: true,
    });

    OrgHierarchyService.validateNoSelfParent(unit);

    return this.repo.create(unit);
  }
}
