import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { ROLE_HIERARCHY_KEY } from "../decorators/require-role-hierarchy.decorator";
import { GatewayUserContext } from "../types/gateway-user-context";

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const minHierarchy = this.reflector.getAllAndOverride<number>(ROLE_HIERARCHY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (minHierarchy === undefined || minHierarchy === null) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as GatewayUserContext | undefined;

    if (!user?.id) {
      throw new ForbiddenException("Missing user context");
    }

    const hierarchy = this.resolveHierarchy(user.role?.hierarchy);

    if (typeof hierarchy !== "number") {
      throw new ForbiddenException("User role hierarchy unavailable");
    }

    if (hierarchy < minHierarchy) {
      throw new ForbiddenException("Insufficient role hierarchy");
    }

    return true;
  }

  private resolveHierarchy(rawHierarchy: number | undefined): number | null {
    if (typeof rawHierarchy === "number") {
      return rawHierarchy;
    }

    const fallbackRaw = this.config.get<string>("ORG_FALLBACK_ROLE_HIERARCHY") ?? "1";
    const fallback = Number(fallbackRaw);
    if (Number.isFinite(fallback)) {
      return fallback;
    }

    return null;
  }
}
