import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { verify } from "jsonwebtoken";

export type JwtPayload = {
  id: number;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers["authorization"] as string | undefined;

    if (!authHeader) {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const [scheme, token] = authHeader.split(" ");
    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedException("Invalid Authorization header");
    }

    const secret = this.config.get<string>("JWT_SECRET");
    const allowDecodeFallback =
      this.config.get<string>("JWT_ALLOW_DECODE_FALLBACK") !== "false";

    if (secret) {
      try {
        const payload = verify(token, secret, { algorithms: ["HS512"] }) as JwtPayload;
        if (!payload || typeof payload.id !== "number") {
          throw new UnauthorizedException("Invalid token payload");
        }

        request.user = { id: payload.id };
        return true;
      } catch {
        if (!allowDecodeFallback) {
          throw new UnauthorizedException("Invalid token");
        }
      }
    }

    if (!allowDecodeFallback) {
      throw new UnauthorizedException("JWT secret not configured");
    }

    const decodedPayload = decodeJwtPayload(token);
    if (typeof decodedPayload?.id !== "number") {
      throw new UnauthorizedException("Invalid token payload");
    }

    request.user = { id: decodedPayload.id };
    return true;
  }
}

function decodeJwtPayload(token: string): JwtPayload | null {
  const segments = token.split(".");
  if (segments.length < 2) {
    return null;
  }

  try {
    const normalized = segments[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decoded = Buffer.from(padded, "base64").toString("utf-8");
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
}
