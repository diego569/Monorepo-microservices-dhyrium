import { Injectable } from "@nestjs/common";
import { MemberRole as PrismaMemberRole } from "@prisma/client";
import { Membership } from "../../domain/entities/membership";
import { MemberRole } from "../../domain/enums/member-role";
import { IMembershipRepository } from "../../domain/interfaces/membership-repository";
import { PrismaService } from "./prisma.service";

@Injectable()
export class PrismaMembershipRepository implements IMembershipRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(membership: Membership): Promise<Membership> {
    const created = await this.prisma.membership.create({
      data: {
        id: membership.id,
        userId: membership.userId,
        unitId: membership.unitId,
        role: this.toPrismaRole(membership.role),
        isPrimary: membership.isPrimary,
        startDate: membership.startDate,
        endDate: membership.endDate,
      },
    });

    return this.toDomain(created);
  }

  async update(membership: Membership): Promise<Membership> {
    const updated = await this.prisma.membership.update({
      where: { id: membership.id },
      data: {
        userId: membership.userId,
        unitId: membership.unitId,
        role: this.toPrismaRole(membership.role),
        isPrimary: membership.isPrimary,
        startDate: membership.startDate,
        endDate: membership.endDate,
      },
    });

    return this.toDomain(updated);
  }

  async findById(id: string): Promise<Membership | null> {
    const found = await this.prisma.membership.findUnique({
      where: { id },
    });

    return found ? this.toDomain(found) : null;
  }

  async findActiveByUser(userId: number): Promise<Membership[]> {
    const rows = await this.prisma.membership.findMany({
      where: {
        userId,
        OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
      },
      orderBy: { startDate: "desc" },
    });

    return rows.map((row) => this.toDomain(row));
  }

  async findByUnitAndRole(
    userId: number,
    unitId: string,
    role: MemberRole
  ): Promise<Membership[]> {
    const rows = await this.prisma.membership.findMany({
      where: { userId, unitId, role: this.toPrismaRole(role) },
      orderBy: { startDate: "desc" },
    });

    return rows.map((row) => this.toDomain(row));
  }

  async findByUnitAtDate(unitId: string, date: Date): Promise<Membership[]> {
    const rows = await this.prisma.membership.findMany({
      where: {
        unitId,
        startDate: { lte: date },
        OR: [{ endDate: null }, { endDate: { gte: date } }],
      },
      orderBy: { startDate: "desc" },
    });

    return rows.map((row) => this.toDomain(row));
  }

  private toDomain(row: {
    id: string;
    userId: number;
    unitId: string;
    role: PrismaMemberRole;
    isPrimary: boolean;
    startDate: Date;
    endDate: Date | null;
  }): Membership {
    return new Membership({
      id: row.id,
      userId: row.userId,
      unitId: row.unitId,
      role: this.toDomainRole(row.role),
      isPrimary: row.isPrimary,
      startDate: row.startDate,
      endDate: row.endDate,
    });
  }

  private toPrismaRole(role: MemberRole): PrismaMemberRole {
    switch (role) {
      case MemberRole.GERENTE:
        return PrismaMemberRole.GERENTE;
      case MemberRole.JEFE:
        return PrismaMemberRole.JEFE;
      case MemberRole.COORDINADOR:
        return PrismaMemberRole.COORDINADOR;
      case MemberRole.ESPECIALISTA:
        return PrismaMemberRole.ESPECIALISTA;
      case MemberRole.ASISTENTE:
        return PrismaMemberRole.ASISTENTE;
      case MemberRole.APOYO:
        return PrismaMemberRole.APOYO;
      default:
        throw new Error(`Unsupported domain role: ${String(role)}`);
    }
  }

  private toDomainRole(role: PrismaMemberRole): MemberRole {
    switch (role) {
      case PrismaMemberRole.GERENTE:
        return MemberRole.GERENTE;
      case PrismaMemberRole.JEFE:
        return MemberRole.JEFE;
      case PrismaMemberRole.COORDINADOR:
        return MemberRole.COORDINADOR;
      case PrismaMemberRole.ESPECIALISTA:
        return MemberRole.ESPECIALISTA;
      case PrismaMemberRole.ASISTENTE:
        return MemberRole.ASISTENTE;
      case PrismaMemberRole.APOYO:
        return MemberRole.APOYO;
      default:
        throw new Error(`Unsupported prisma role: ${String(role)}`);
    }
  }
}
