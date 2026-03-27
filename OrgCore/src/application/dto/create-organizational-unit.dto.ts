import { UnitType } from "../../domain/enums/unit-type";

export type CreateOrganizationalUnitDto = {
  name: string;
  codemap?: string | null;
  type: UnitType;
  parentId?: string | null;
};

export type UpdateOrganizationalUnitDto = {
  name?: string;
  codemap?: string | null;
  type?: UnitType;
};
