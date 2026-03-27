import { Membership } from "../entities/membership";
import { MemberRole } from "../enums/member-role";

export interface IMembershipRepository {
  create(membership: Membership): Promise<Membership>;
  update(membership: Membership): Promise<Membership>;
  findById(id: string): Promise<Membership | null>;
  findActiveByUser(userId: number): Promise<Membership[]>;
  findByUnitAndRole(userId: number, unitId: string, role: MemberRole): Promise<Membership[]>;
  findByUnitAtDate(unitId: string, date: Date): Promise<Membership[]>;
}
