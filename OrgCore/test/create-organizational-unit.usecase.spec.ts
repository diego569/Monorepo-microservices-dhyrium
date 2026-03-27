import { CreateOrganizationalUnitUseCase } from "../src/application/use-cases/create-organizational-unit.usecase";
import { UnitType } from "../src/domain/enums/unit-type";
import { IOrgUnitRepository } from "../src/domain/interfaces/org-unit-repository";
import { OrganizationalUnit } from "../src/domain/entities/organizational-unit";

class FakeOrgUnitRepo implements IOrgUnitRepository {
  private items: OrganizationalUnit[] = [];

  async create(unit: OrganizationalUnit): Promise<OrganizationalUnit> {
    this.items.push(unit);
    return unit;
  }

  async update(unit: OrganizationalUnit): Promise<OrganizationalUnit> {
    const idx = this.items.findIndex((u) => u.id === unit.id);
    if (idx >= 0) this.items[idx] = unit;
    return unit;
  }

  async findById(id: string): Promise<OrganizationalUnit | null> {
    return this.items.find((u) => u.id === id) ?? null;
  }

  async findChildren(parentId: string): Promise<OrganizationalUnit[]> {
    return this.items.filter((u) => u.parentId === parentId);
  }
}

describe("CreateOrganizationalUnitUseCase", () => {
  it("creates a unit with valid parent", async () => {
    const repo = new FakeOrgUnitRepo();
    const useCase = new CreateOrganizationalUnitUseCase(repo);

    const unit = await useCase.execute({
      name: "Gerencia",
      codemap: "G-01",
      type: UnitType.GERENCIA,
      parentId: null,
    });

    expect(unit.name).toBe("Gerencia");
    expect(unit.codemap).toBe("G-01");
    expect(unit.type).toBe(UnitType.GERENCIA);
  });
});
