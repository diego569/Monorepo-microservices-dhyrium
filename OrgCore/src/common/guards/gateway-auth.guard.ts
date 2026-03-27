import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GatewayUserContext } from "../types/gateway-user-context";

function readHeaderValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

@Injectable()
export class GatewayAuthGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | string[] | undefined>;
      user?: GatewayUserContext;
    }>();

    const userIdHeader = readHeaderValue(request.headers["x-user-id"]);
    const profileHeader = readHeaderValue(request.headers["x-user-profile"]);
    const roleHeader = readHeaderValue(request.headers["x-user-role"]);
    const gatewaySecretHeader = readHeaderValue(request.headers["x-gateway-secret"]);
    const expectedSecret = this.config.get<string>("GATEWAY_SHARED_SECRET") ?? "";

    if (expectedSecret && gatewaySecretHeader !== expectedSecret) {
      throw new UnauthorizedException("Invalid gateway signature.");
    }

    const userId = Number(userIdHeader);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new UnauthorizedException("Missing or invalid X-User-Id header.");
    }

    let parsedProfile: Partial<GatewayUserContext> = {};
    if (profileHeader) {
      try {
        const decoded = Buffer.from(profileHeader, "base64").toString("utf-8");
        const parsed = JSON.parse(decoded) as Partial<GatewayUserContext>;
        if (parsed && typeof parsed.id === "number" && parsed.id !== userId) {
          throw new UnauthorizedException("X-User profile does not match X-User-Id.");
        }
        parsedProfile = parsed ?? {};
      } catch (error) {
        if (error instanceof UnauthorizedException) {
          throw error;
        }
        throw new UnauthorizedException("Invalid X-User-Profile header.");
      }
    }

    request.user = {
      ...parsedProfile,
      id: userId,
      role: {
        ...(parsedProfile.role ?? {}),
        name: roleHeader ?? parsedProfile.role?.name,
      },
    };

    return true;
  }
}
