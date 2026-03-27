import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { HttpModule } from "@nestjs/axios";
import { OrgController } from "./infrastructure/transport/org.controller";
import { PrismaService } from "./infrastructure/persistence/prisma.service";
import { PrismaOrgUnitRepository } from "./infrastructure/persistence/prisma-org-unit.repository";
import { PrismaMembershipRepository } from "./infrastructure/persistence/prisma-membership.repository";
import { ORG_UNIT_REPOSITORY, MEMBERSHIP_REPOSITORY } from "./infrastructure/persistence/persistence.constants";
import { CreateOrganizationalUnitUseCase } from "./application/use-cases/create-organizational-unit.usecase";
import { AssignUserToUnitUseCase } from "./application/use-cases/assign-user-to-unit.usecase";
import { TerminateMembershipUseCase } from "./application/use-cases/terminate-membership.usecase";
import { UpdateMembershipUseCase } from "./application/use-cases/update-membership.usecase";
import { MoveOrganizationalUnitUseCase } from "./application/use-cases/move-organizational-unit.usecase";
import { UpdateOrganizationalUnitUseCase } from "./application/use-cases/update-organizational-unit.usecase";
import { DeactivateOrganizationalUnitUseCase } from "./application/use-cases/deactivate-organizational-unit.usecase";
import { GetOrganizationalTreeQuery } from "./application/queries/get-organizational-tree.query";
import { GetUnitMembersAtDateQuery } from "./application/queries/get-unit-members-at-date.query";
import { GetUserActiveUnitsQuery } from "./application/queries/get-user-active-units.query";
import { LegacyUserClient } from "./infrastructure/external-services/legacy-user.client";
import { GatewayAuthGuard } from "./common/guards/gateway-auth.guard";
import { RoleGuard } from "./common/guards/role.guard";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HttpModule,
  ],
  controllers: [OrgController],
  providers: [
    PrismaService,
    LegacyUserClient,
    PrismaOrgUnitRepository,
    PrismaMembershipRepository,
    { provide: ORG_UNIT_REPOSITORY, useExisting: PrismaOrgUnitRepository },
    { provide: MEMBERSHIP_REPOSITORY, useExisting: PrismaMembershipRepository },
    {
      provide: CreateOrganizationalUnitUseCase,
      useFactory: (repo: PrismaOrgUnitRepository) => new CreateOrganizationalUnitUseCase(repo),
      inject: [ORG_UNIT_REPOSITORY],
    },
    {
      provide: AssignUserToUnitUseCase,
      useFactory: (repo: PrismaMembershipRepository) => new AssignUserToUnitUseCase(repo),
      inject: [MEMBERSHIP_REPOSITORY],
    },
    {
      provide: TerminateMembershipUseCase,
      useFactory: (repo: PrismaMembershipRepository) => new TerminateMembershipUseCase(repo),
      inject: [MEMBERSHIP_REPOSITORY],
    },
    {
      provide: UpdateMembershipUseCase,
      useFactory: (repo: PrismaMembershipRepository) => new UpdateMembershipUseCase(repo),
      inject: [MEMBERSHIP_REPOSITORY],
    },
    {
      provide: MoveOrganizationalUnitUseCase,
      useFactory: (repo: PrismaOrgUnitRepository) => new MoveOrganizationalUnitUseCase(repo),
      inject: [ORG_UNIT_REPOSITORY],
    },
    {
      provide: UpdateOrganizationalUnitUseCase,
      useFactory: (repo: PrismaOrgUnitRepository) => new UpdateOrganizationalUnitUseCase(repo),
      inject: [ORG_UNIT_REPOSITORY],
    },
    {
      provide: DeactivateOrganizationalUnitUseCase,
      useFactory: (repo: PrismaOrgUnitRepository) => new DeactivateOrganizationalUnitUseCase(repo),
      inject: [ORG_UNIT_REPOSITORY],
    },
    {
      provide: GetOrganizationalTreeQuery,
      useFactory: (repo: PrismaOrgUnitRepository) => new GetOrganizationalTreeQuery(repo),
      inject: [ORG_UNIT_REPOSITORY],
    },
    {
      provide: GetUnitMembersAtDateQuery,
      useFactory: (repo: PrismaMembershipRepository) => new GetUnitMembersAtDateQuery(repo),
      inject: [MEMBERSHIP_REPOSITORY],
    },
    {
      provide: GetUserActiveUnitsQuery,
      useFactory: (repo: PrismaMembershipRepository) => new GetUserActiveUnitsQuery(repo),
      inject: [MEMBERSHIP_REPOSITORY],
    },
    GatewayAuthGuard,
    {
      provide: APP_GUARD,
      useExisting: GatewayAuthGuard,
    },
    RoleGuard,
  ],
})
export class OrgCoreModule {}
