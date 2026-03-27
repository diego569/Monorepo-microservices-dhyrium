import { Test } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { OrgController } from "../src/infrastructure/transport/org.controller";
import { CreateOrganizationalUnitUseCase } from "../src/application/use-cases/create-organizational-unit.usecase";
import { AssignUserToUnitUseCase } from "../src/application/use-cases/assign-user-to-unit.usecase";
import { TerminateMembershipUseCase } from "../src/application/use-cases/terminate-membership.usecase";
import { MoveOrganizationalUnitUseCase } from "../src/application/use-cases/move-organizational-unit.usecase";
import { GetOrganizationalTreeQuery } from "../src/application/queries/get-organizational-tree.query";
import { GetUnitMembersAtDateQuery } from "../src/application/queries/get-unit-members-at-date.query";
import { GetUserActiveUnitsQuery } from "../src/application/queries/get-user-active-units.query";
import { JwtAuthGuard } from "../src/common/guards/jwt-auth.guard";
import { RoleGuard } from "../src/common/guards/role.guard";

const allowGuard = { canActivate: () => true };

describe("OrgController (integration)", () => {
  let app: INestApplication;

  const createOrgUnit = { execute: jest.fn() };
  const assignUser = { execute: jest.fn() };
  const terminateMembership = { execute: jest.fn() };
  const moveOrgUnit = { execute: jest.fn() };
  const getTree = { execute: jest.fn() };
  const getMembersAtDate = { execute: jest.fn() };
  const getUserUnits = { execute: jest.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [OrgController],
      providers: [
        { provide: CreateOrganizationalUnitUseCase, useValue: createOrgUnit },
        { provide: AssignUserToUnitUseCase, useValue: assignUser },
        { provide: TerminateMembershipUseCase, useValue: terminateMembership },
        { provide: MoveOrganizationalUnitUseCase, useValue: moveOrgUnit },
        { provide: GetOrganizationalTreeQuery, useValue: getTree },
        { provide: GetUnitMembersAtDateQuery, useValue: getMembersAtDate },
        { provide: GetUserActiveUnitsQuery, useValue: getUserUnits },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(allowGuard)
      .overrideGuard(RoleGuard)
      .useValue(allowGuard)
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/v1/org/tree returns tree", async () => {
    getTree.execute.mockResolvedValueOnce({ unit: { id: "root" }, children: [] });

    const res = await request(app.getHttpServer())
      .get("/api/v1/org/tree")
      .query({ rootId: "root" })
      .expect(200);

    expect(res.body).toEqual({ unit: { id: "root" }, children: [] });
    expect(getTree.execute).toHaveBeenCalledWith("root");
  });

  it("GET /api/v1/org/units/:id/members uses date", async () => {
    getMembersAtDate.execute.mockResolvedValueOnce([{ id: "m1" }]);

    const res = await request(app.getHttpServer())
      .get("/api/v1/org/units/u-1/members")
      .query({ date: "2025-02-01" })
      .expect(200);

    expect(res.body).toEqual([{ id: "m1" }]);
    expect(getMembersAtDate.execute).toHaveBeenCalled();
    const [, passedDate] = getMembersAtDate.execute.mock.calls[0];
    expect(passedDate instanceof Date).toBe(true);
  });

  it("GET /api/v1/org/users/:legacyId/units returns memberships", async () => {
    getUserUnits.execute.mockResolvedValueOnce([{ id: "m2" }]);

    const res = await request(app.getHttpServer())
      .get("/api/v1/org/users/123/units")
      .expect(200);

    expect(res.body).toEqual([{ id: "m2" }]);
    expect(getUserUnits.execute).toHaveBeenCalledWith(123);
  });

  it("POST /api/v1/org/units creates a unit", async () => {
    createOrgUnit.execute.mockResolvedValueOnce({ id: "u-1" });

    const res = await request(app.getHttpServer())
      .post("/api/v1/org/units")
      .send({ name: "Gerencia", type: "GERENCIA", parentId: null })
      .expect(201);

    expect(res.body).toEqual({ id: "u-1" });
    expect(createOrgUnit.execute).toHaveBeenCalledWith({
      name: "Gerencia",
      type: "GERENCIA",
      parentId: null,
    });
  });

  it("POST /api/v1/org/memberships assigns user", async () => {
    assignUser.execute.mockResolvedValueOnce({ id: "m-1" });

    const res = await request(app.getHttpServer())
      .post("/api/v1/org/memberships")
      .send({
        userId: 1,
        unitId: "u-1",
        role: "GERENTE",
        isPrimary: true,
        startDate: "2025-01-01",
      })
      .expect(201);

    expect(res.body).toEqual({ id: "m-1" });
    const call = assignUser.execute.mock.calls[0][0];
    expect(call.userId).toBe(1);
    expect(call.role).toBe("GERENTE");
    expect(call.startDate instanceof Date).toBe(true);
  });

  it("PATCH /api/v1/org/memberships/:id/terminate terminates", async () => {
    terminateMembership.execute.mockResolvedValueOnce(undefined);

    await request(app.getHttpServer())
      .patch("/api/v1/org/memberships/m-1/terminate")
      .expect(200);

    expect(terminateMembership.execute).toHaveBeenCalledWith({ membershipId: "m-1" });
  });

  it("PATCH /api/v1/org/units/:id/move moves unit", async () => {
    moveOrgUnit.execute.mockResolvedValueOnce(undefined);

    await request(app.getHttpServer())
      .patch("/api/v1/org/units/u-1/move")
      .send({ newParentId: "u-2" })
      .expect(200);

    expect(moveOrgUnit.execute).toHaveBeenCalledWith({ unitId: "u-1", newParentId: "u-2" });
  });
});
