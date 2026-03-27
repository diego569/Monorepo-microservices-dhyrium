import { IMembershipRepository } from "../../domain/interfaces/membership-repository";
import { TerminateMembershipDto } from "../dto/terminate-membership.dto";

export class TerminateMembershipUseCase {
  constructor(private readonly membershipRepo: IMembershipRepository) {}

  async execute(dto: TerminateMembershipDto): Promise<void> {
    const membership = await this.membershipRepo.findById(dto.membershipId);
    if (!membership) {
      throw new Error("Membership not found");
    }

    const endDate = dto.endDate ?? new Date();
    membership.terminate(endDate);

    await this.membershipRepo.update(membership);
  }
}
