import { Injectable } from "@nestjs/common";
import { UnitType as PrismaUnitType } from "@prisma/client";
import { OrganizationalUnit } from "../../domain/entities/organizational-unit";
import { UnitType } from "../../domain/enums/unit-type";
import { IOrgUnitRepository } from "../../domain/interfaces/org-unit-repository";
import { PrismaService } from "./prisma.service";

@Injectable()
export class PrismaOrgUnitRepository implements IOrgUnitRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(unit: OrganizationalUnit): Promise<OrganizationalUnit> {
    const created = await this.prisma.organizationalUnit.create({
      data: {
        id: unit.id,
        name: unit.name,
        codemap: unit.codemap,
        type: this.toPrismaType(unit.type),
        parentId: unit.parentId,
        isActive: unit.isActive,
      },
    });

    return this.toDomain(created);
  }

  async update(unit: OrganizationalUnit): Promise<OrganizationalUnit> {
    const updated = await this.prisma.organizationalUnit.update({
      where: { id: unit.id },
      data: {
        name: unit.name,
        codemap: unit.codemap,
        type: this.toPrismaType(unit.type),
        parentId: unit.parentId,
        isActive: unit.isActive,
      },
    });

    return this.toDomain(updated);
  }

  async findById(id: string): Promise<OrganizationalUnit | null> {
    const found = await this.prisma.organizationalUnit.findFirst({
      where: { id, isActive: true },
    });

    return found ? this.toDomain(found) : null;
  }

  async findChildren(parentId: string): Promise<OrganizationalUnit[]> {
    const rows = await this.prisma.organizationalUnit.findMany({
      where: { parentId, isActive: true },
      orderBy: { name: "asc" },
    });

    return rows.map((row) => this.toDomain(row));
  }

  private toDomain(row: {
    id: string;
    name: string;
    codemap: string | null;
    type: PrismaUnitType;
    parentId: string | null;
    isActive: boolean;
  }): OrganizationalUnit {
    return new OrganizationalUnit({
      id: row.id,
      name: row.name,
      codemap: row.codemap,
      type: this.toDomainType(row.type),
      parentId: row.parentId,
      isActive: row.isActive,
    });
  }

  private toPrismaType(type: UnitType): PrismaUnitType {
    switch (type) {
      case UnitType.GERENCIA:
        return PrismaUnitType.GERENCIA;
      case UnitType.OFICINA:
        return PrismaUnitType.OFICINA;
      case UnitType.GRUPO:
        return PrismaUnitType.GRUPO;
      case UnitType.ESPECIALIDAD:
        return PrismaUnitType.ESPECIALIDAD;
      case UnitType.COMITE_TEMPORAL:
        return PrismaUnitType.COMITE_TEMPORAL;
      default:
        throw new Error(`Unsupported domain unit type: ${String(type)}`);
    }
  }

  private toDomainType(type: PrismaUnitType): UnitType {
    switch (type) {
      case PrismaUnitType.GERENCIA:
        return UnitType.GERENCIA;
      case PrismaUnitType.OFICINA:
        return UnitType.OFICINA;
      case PrismaUnitType.GRUPO:
        return UnitType.GRUPO;
      case PrismaUnitType.ESPECIALIDAD:
        return UnitType.ESPECIALIDAD;
      case PrismaUnitType.COMITE_TEMPORAL:
        return UnitType.COMITE_TEMPORAL;
      default:
        throw new Error(`Unsupported prisma unit type: ${String(type)}`);
    }
  }
}
