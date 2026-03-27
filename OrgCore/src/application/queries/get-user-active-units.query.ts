import { IMembershipRepository } from "../../domain/interfaces/membership-repository";
import { Membership } from "../../domain/entities/membership";

export class GetUserActiveUnitsQuery {
  constructor(private readonly membershipRepo: IMembershipRepository) {}

  async execute(userId: number): Promise<Membership[]> {
    return this.membershipRepo.findActiveByUser(userId);
  }
}
