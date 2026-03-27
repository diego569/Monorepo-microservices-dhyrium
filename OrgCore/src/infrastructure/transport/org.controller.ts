import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AssignUserToUnitUseCase } from "../../application/use-cases/assign-user-to-unit.usecase";
import { CreateOrganizationalUnitUseCase } from "../../application/use-cases/create-organizational-unit.usecase";
import { MoveOrganizationalUnitUseCase } from "../../application/use-cases/move-organizational-unit.usecase";
import { TerminateMembershipUseCase } from "../../application/use-cases/terminate-membership.usecase";
import { UpdateOrganizationalUnitUseCase } from "../../application/use-cases/update-organizational-unit.usecase";
import { DeactivateOrganizationalUnitUseCase } from "../../application/use-cases/deactivate-organizational-unit.usecase";
import { UpdateMembershipUseCase } from "../../application/use-cases/update-membership.usecase";
import { GetOrganizationalTreeQuery } from "../../application/queries/get-organizational-tree.query";
import { GetUnitMembersAtDateQuery } from "../../application/queries/get-unit-members-at-date.query";
import { GetUserActiveUnitsQuery } from "../../application/queries/get-user-active-units.query";
import { AssignUserToUnitDto } from "../../application/dto/assign-user-to-unit.dto";
import {
  CreateOrganizationalUnitDto,
  UpdateOrganizationalUnitDto,
} from "../../application/dto/create-organizational-unit.dto";
import { RoleGuard } from "../../common/guards/role.guard";
import { RequireRoleHierarchy } from "../../common/decorators/require-role-hierarchy.decorator";
import { ORG_MUTATION_MIN_HIERARCHY } from "../../common/constants/role.constants";
import { LegacyUserClient } from "../external-services/legacy-user.client";
import {
  presentMembership,
  presentOrganizationalTree,
  presentOrganizationalUnit,
} from "./org.presenter";

type UpdateMembershipRequestDto = {
  role?: AssignUserToUnitDto["role"];
  isPrimary?: boolean;
  startDate?: string;
  endDate?: string | null;
};

@Controller("api/v1/org")
export class OrgController {
  constructor(
    private readonly createOrgUnit: CreateOrganizationalUnitUseCase,
    private readonly assignUser: AssignUserToUnitUseCase,
    private readonly terminateMembership: TerminateMembershipUseCase,
    private readonly moveOrgUnit: MoveOrganizationalUnitUseCase,
    private readonly updateOrgUnit: UpdateOrganizationalUnitUseCase,
    private readonly deactivateOrgUnit: DeactivateOrganizationalUnitUseCase,
    private readonly updateMembership: UpdateMembershipUseCase,
    private readonly getTree: GetOrganizationalTreeQuery,
    private readonly getMembersAtDate: GetUnitMembersAtDateQuery,
    private readonly getUserUnits: GetUserActiveUnitsQuery,
    private readonly legacyUserClient: LegacyUserClient
  ) {}

  @Get("tree")
  async getTreeEndpoint(@Query("rootId") rootId: string) {
    const tree = await this.getTree.execute(rootId);
    return presentOrganizationalTree(tree);
  }

  @Get("units/:id/members")
  async getMembersAtDateEndpoint(
    @Param("id") unitId: string,
    @Query("date") date?: string
  ) {
    const targetDate = date ? new Date(date) : new Date();
    const memberships = await this.getMembersAtDate.execute(unitId, targetDate);
    return memberships.map((membership) => presentMembership(membership, targetDate));
  }

  @Get("users/:legacyId/units")
  async getUserUnitsEndpoint(@Param("legacyId") legacyId: string) {
    const memberships = await this.getUserUnits.execute(Number(legacyId));
    return memberships.map((membership) => presentMembership(membership));
  }

  @Get("users/active")
  async getActiveLegacyUsers(@Query("includeInactive") includeInactive?: string) {
    const users = await this.legacyUserClient.getActiveUsers();
    if (includeInactive === "true") {
      return users;
    }
    return users.filter((user) => user.status !== false);
  }

  @Post("units")
  @UseGuards(RoleGuard)
  @RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)
  async createUnit(@Body() body: CreateOrganizationalUnitDto) {
    const created = await this.createOrgUnit.execute(body);
    return presentOrganizationalUnit(created);
  }

  @Patch("units/:id")
  @UseGuards(RoleGuard)
  @RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)
  async updateUnit(@Param("id") id: string, @Body() body: UpdateOrganizationalUnitDto) {
    const updated = await this.updateOrgUnit.execute(id, body);
    return presentOrganizationalUnit(updated);
  }

  @Delete("units/:id")
  @UseGuards(RoleGuard)
  @RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)
  async deleteUnit(@Param("id") id: string) {
    await this.deactivateOrgUnit.execute(id);
    return { ok: true };
  }

  @Post("memberships")
  @UseGuards(RoleGuard)
  @RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)
  async assignUserToUnit(@Body() body: AssignUserToUnitDto) {
    const created = await this.assignUser.execute({
      ...body,
      startDate: new Date(body.startDate),
    });
    return presentMembership(created);
  }

  @Patch("memberships/:id/terminate")
  @UseGuards(RoleGuard)
  @RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)
  async terminate(@Param("id") id: string) {
    await this.terminateMembership.execute({ membershipId: id });
    return { ok: true };
  }

  @Patch("memberships/:id")
  @UseGuards(RoleGuard)
  @RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)
  async updateMembershipEndpoint(@Param("id") id: string, @Body() body: UpdateMembershipRequestDto) {
    const updated = await this.updateMembership.execute(id, {
      role: body.role,
      isPrimary: body.isPrimary,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
      endDate: body.endDate === undefined ? undefined : (body.endDate ? new Date(body.endDate) : null),
    });
    return presentMembership(updated);
  }

  @Delete("memberships/:id")
  @UseGuards(RoleGuard)
  @RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)
  async deleteMembershipEndpoint(@Param("id") id: string) {
    await this.terminateMembership.execute({ membershipId: id });
    return { ok: true };
  }

  @Patch("units/:id/move")
  @UseGuards(RoleGuard)
  @RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)
  async moveUnit(@Param("id") id: string, @Body("newParentId") newParentId: string | null) {
    await this.moveOrgUnit.execute({ unitId: id, newParentId });
    return { ok: true };
  }
}
