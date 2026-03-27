import { randomUUID } from "crypto";
import { Membership } from "../../domain/entities/membership";
import { IMembershipRepository } from "../../domain/interfaces/membership-repository";
import { AssignUserToUnitDto } from "../dto/assign-user-to-unit.dto";

export class AssignUserToUnitUseCase {
  constructor(private readonly membershipRepo: IMembershipRepository) {}

  async execute(dto: AssignUserToUnitDto): Promise<Membership> {
    const existing = await this.membershipRepo.findByUnitAndRole(
      dto.userId,
      dto.unitId,
      dto.role
    );

    const overlapping = existing.some((m) => !m.endDate || m.endDate >= dto.startDate);
    if (overlapping) {
      throw new Error("User already has an overlapping role assignment in this unit");
    }

    const membership = new Membership({
      id: randomUUID(),
      userId: dto.userId,
      unitId: dto.unitId,
      role: dto.role,
      isPrimary: dto.isPrimary ?? false,
      startDate: dto.startDate,
      endDate: null,
    });

    return this.membershipRepo.create(membership);
  }
}
