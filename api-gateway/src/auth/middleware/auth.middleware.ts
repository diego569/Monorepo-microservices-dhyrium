import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NextFunction, Request, Response } from "express";
import { JsonWebTokenError, JwtPayload, TokenExpiredError, verify } from "jsonwebtoken";
import { LegacyErpService } from "../services/legacy-erp.service";
import { setGatewayToken, setGatewayUserContext } from "../../common/types/gateway-request";

type LegacyJwtPayload = JwtPayload & {
  id?: number;
};

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly config: ConfigService,
    private readonly legacyErpService: LegacyErpService
  ) {}

  async use(req: Request, _res: Response, next: NextFunction): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new UnauthorizedException("Missing Authorization header.");
      }

      const [scheme, token] = authHeader.split(" ");
      if (scheme !== "Bearer" || !token) {
        throw new UnauthorizedException("Invalid Authorization header.");
      }

      const secret = this.config.get<string>("LEGACY_JWT_SECRET");
      if (!secret) {
        throw new UnauthorizedException("Gateway JWT secret is not configured.");
      }

      const payload = verify(token, secret, { algorithms: ["HS512"] }) as LegacyJwtPayload;
      if (!payload || typeof payload.id !== "number") {
        throw new UnauthorizedException("Invalid JWT payload. Expected { id: number }.");
      }

      const hydratedUser = await this.legacyErpService.getHydratedUser(payload.id, token);
      setGatewayUserContext(req, hydratedUser);
      setGatewayToken(req, token);
      next();
    } catch (error) {
      if (error instanceof JsonWebTokenError || error instanceof TokenExpiredError) {
        next(new UnauthorizedException("Legacy JWT is invalid or expired."));
        return;
      }

      next(error);
    }
  }
}
