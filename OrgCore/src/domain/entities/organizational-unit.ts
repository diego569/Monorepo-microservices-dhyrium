import { UnitType } from "../enums/unit-type";

export type OrganizationalUnitProps = {
  id: string;
  name: string;
  codemap?: string | null;
  type: UnitType;
  parentId?: string | null;
  isActive: boolean;
};

export class OrganizationalUnit {
  private _id: string;
  private _name: string;
  private _codemap: string | null;
  private _type: UnitType;
  private _parentId: string | null;
  private _isActive: boolean;

  constructor(props: OrganizationalUnitProps) {
    if (props.parentId && props.parentId === props.id) {
      throw new Error("parentId cannot be the same as id");
    }

    this._id = props.id;
    this._name = props.name;
    this._codemap = props.codemap ?? null;
    this._type = props.type;
    this._parentId = props.parentId ?? null;
    this._isActive = props.isActive;
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get codemap(): string | null {
    return this._codemap;
  }

  get type(): UnitType {
    return this._type;
  }

  get parentId(): string | null {
    return this._parentId;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  rename(name: string): void {
    this._name = name;
  }

  setType(type: UnitType): void {
    this._type = type;
  }

  setCodemap(codemap: string | null): void {
    this._codemap = codemap;
  }

  setParent(parentId: string | null): void {
    if (parentId && parentId === this._id) {
      throw new Error("parentId cannot be the same as id");
    }

    this._parentId = parentId;
  }

  deactivate(): void {
    this._isActive = false;
  }
}
