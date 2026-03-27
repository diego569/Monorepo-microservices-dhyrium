import { Membership } from "../src/domain/entities/membership";
import { MemberRole } from "../src/domain/enums/member-role";

describe("Membership", () => {
  it("rejects endDate before startDate", () => {
    const startDate = new Date("2025-01-10");
    const endDate = new Date("2025-01-01");

    expect(() =>
      new Membership({
        id: "m-1",
        userId: 1,
        unitId: "u-1",
        role: MemberRole.GERENTE,
        isPrimary: true,
        startDate,
        endDate,
      })
    ).toThrow("endDate cannot be earlier than startDate");
  });

  it("terminates with valid endDate", () => {
    const membership = new Membership({
      id: "m-1",
      userId: 1,
      unitId: "u-1",
      role: MemberRole.GERENTE,
      isPrimary: true,
      startDate: new Date("2025-01-01"),
      endDate: null,
    });

    membership.terminate(new Date("2025-02-01"));
    expect(membership.endDate?.toISOString()).toBe(new Date("2025-02-01").toISOString());
  });
});
