import { IMembershipRepository } from "../../domain/interfaces/membership-repository";
import { Membership } from "../../domain/entities/membership";

export class GetUnitMembersAtDateQuery {
  constructor(private readonly membershipRepo: IMembershipRepository) {}

  async execute(unitId: string, date: Date): Promise<Membership[]> {
    return this.membershipRepo.findByUnitAtDate(unitId, date);
  }
}
