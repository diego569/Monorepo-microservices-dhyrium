import { AssignUserToUnitUseCase } from "../src/application/use-cases/assign-user-to-unit.usecase";
import { MemberRole } from "../src/domain/enums/member-role";
import { Membership } from "../src/domain/entities/membership";
import { IMembershipRepository } from "../src/domain/interfaces/membership-repository";

class FakeMembershipRepo implements IMembershipRepository {
  private items: Membership[] = [];

  async create(membership: Membership): Promise<Membership> {
    this.items.push(membership);
    return membership;
  }

  async update(membership: Membership): Promise<Membership> {
    const idx = this.items.findIndex((m) => m.id === membership.id);
    if (idx >= 0) this.items[idx] = membership;
    return membership;
  }

  async findById(id: string): Promise<Membership | null> {
    return this.items.find((m) => m.id === id) ?? null;
  }

  async findActiveByUser(userId: number): Promise<Membership[]> {
    return this.items.filter((m) => m.userId === userId && (!m.endDate || m.endDate >= new Date()));
  }

  async findByUnitAndRole(userId: number, unitId: string, role: MemberRole): Promise<Membership[]> {
    return this.items.filter((m) => m.userId === userId && m.unitId === unitId && m.role === role);
  }

  async findByUnitAtDate(unitId: string, date: Date): Promise<Membership[]> {
    return this.items.filter(
      (m) => m.unitId === unitId && m.startDate <= date && (!m.endDate || m.endDate >= date)
    );
  }
}

describe("AssignUserToUnitUseCase", () => {
  it("rejects overlapping role assignments", async () => {
    const repo = new FakeMembershipRepo();
    const useCase = new AssignUserToUnitUseCase(repo);

    await useCase.execute({
      userId: 1,
      unitId: "u-1",
      role: MemberRole.GERENTE,
      isPrimary: true,
      startDate: new Date("2025-01-01"),
    });

    await expect(
      useCase.execute({
        userId: 1,
        unitId: "u-1",
        role: MemberRole.GERENTE,
        isPrimary: false,
        startDate: new Date("2025-01-15"),
      })
    ).rejects.toThrow("User already has an overlapping role assignment in this unit");
  });
});
