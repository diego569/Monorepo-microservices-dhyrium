import { SetMetadata } from "@nestjs/common";

export const ROLE_HIERARCHY_KEY = "ROLE_HIERARCHY_KEY";

export const RequireRoleHierarchy = (minHierarchy: number) =>
  SetMetadata(ROLE_HIERARCHY_KEY, minHierarchy);
