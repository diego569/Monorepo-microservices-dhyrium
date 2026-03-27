import { OrganizationalUnit } from "../src/domain/entities/organizational-unit";
import { UnitType } from "../src/domain/enums/unit-type";

describe("OrganizationalUnit", () => {
  it("rejects self-parenting", () => {
    expect(() =>
      new OrganizationalUnit({
        id: "unit-1",
        name: "Unit",
        type: UnitType.GERENCIA,
        parentId: "unit-1",
        isActive: true,
      })
    ).toThrow("parentId cannot be the same as id");
  });

  it("allows renaming", () => {
    const unit = new OrganizationalUnit({
      id: "unit-1",
      name: "Old",
      type: UnitType.GERENCIA,
      parentId: null,
      isActive: true,
    });

    unit.rename("New");
    expect(unit.name).toBe("New");
  });
});
