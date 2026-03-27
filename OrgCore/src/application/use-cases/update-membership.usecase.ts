import { IMembershipRepository } from "../../domain/interfaces/membership-repository";
import { UpdateMembershipDto } from "../dto/update-membership.dto";

export class UpdateMembershipUseCase {
  constructor(private readonly membershipRepo: IMembershipRepository) {}

  async execute(membershipId: string, dto: UpdateMembershipDto) {
    const membership = await this.membershipRepo.findById(membershipId);
    if (!membership) {
      throw new Error("Membership not found");
    }

    membership.updateDetails({
      role: dto.role,
      isPrimary: dto.isPrimary,
      startDate: dto.startDate,
      endDate: dto.endDate,
    });

    return this.membershipRepo.update(membership);
  }
}
