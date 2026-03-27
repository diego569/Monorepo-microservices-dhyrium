import { Injectable, NestMiddleware, UnauthorizedException } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";
import { getGatewayUserContext } from "../common/types/gateway-request";
import { ProxyService } from "./proxy.service";

@Injectable()
export class ProxyMiddleware implements NestMiddleware {
  constructor(private readonly proxyService: ProxyService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const hasGatewayUser = Boolean(getGatewayUserContext(req));
    if (!hasGatewayUser) {
      next(new UnauthorizedException("Missing gateway user context."));
      return;
    }

    if (req.path.startsWith("/api/v1/org")) {
      this.proxyService.forwardOrg(req, res, next);
      return;
    }

    if (req.path.startsWith("/api/v1/meetings")) {
      this.proxyService.forwardMeetings(req, res, next);
      return;
    }

    next();
  }
}
