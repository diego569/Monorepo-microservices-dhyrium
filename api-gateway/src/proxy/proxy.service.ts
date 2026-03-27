import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NextFunction, Request, RequestHandler, Response } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { ServerResponse } from "http";
import {
  DOWNSTREAM_GATEWAY_SECRET_HEADER,
  DOWNSTREAM_USER_ID_HEADER,
  DOWNSTREAM_USER_PROFILE_HEADER,
  DOWNSTREAM_USER_ROLE_HEADER,
} from "../common/constants/header.constants";
import { getGatewayUserContext } from "../common/types/gateway-request";

@Injectable()
export class ProxyService {
  private readonly orgProxy: RequestHandler;
  private readonly meetingsProxy: RequestHandler;
  private readonly sharedSecret: string;

  constructor(private readonly config: ConfigService) {
    const proxyTimeoutMs = Number(this.config.get<string>("GATEWAY_PROXY_TIMEOUT_MS") ?? 15000);
    const orgTarget = this.config.get<string>("ORGCORE_BASE_URL") ?? "http://localhost:3002";
    const meetingsTarget = this.config.get<string>("MEETINGS_BASE_URL") ?? "http://localhost:3003";

    this.sharedSecret = this.config.get<string>("GATEWAY_SHARED_SECRET") ?? "";
    this.orgProxy = this.createTargetProxy(orgTarget, proxyTimeoutMs);
    this.meetingsProxy = this.createTargetProxy(meetingsTarget, proxyTimeoutMs);
  }

  forwardOrg(req: Request, res: Response, next: NextFunction): void {
    this.orgProxy(req, res, next);
  }

  forwardMeetings(req: Request, res: Response, next: NextFunction): void {
    this.meetingsProxy(req, res, next);
  }

  private createTargetProxy(target: string, timeoutMs: number): RequestHandler {
    const proxy = createProxyMiddleware<Request, Response>({
      target,
      changeOrigin: true,
      xfwd: true,
      proxyTimeout: timeoutMs,
      timeout: timeoutMs,
      on: {
        proxyReq: (proxyReq, req) => {
          const user = getGatewayUserContext(req);
          if (!user) {
            return;
          }

          proxyReq.setHeader(DOWNSTREAM_USER_ID_HEADER, String(user.id));
          proxyReq.setHeader(DOWNSTREAM_USER_ROLE_HEADER, user.role?.name ?? "");
          proxyReq.setHeader(
            DOWNSTREAM_USER_PROFILE_HEADER,
            Buffer.from(JSON.stringify(user), "utf-8").toString("base64")
          );

          if (this.sharedSecret) {
            proxyReq.setHeader(DOWNSTREAM_GATEWAY_SECRET_HEADER, this.sharedSecret);
          }

          proxyReq.removeHeader("authorization");
        },
        error: (_error, _req, res) => {
          if (!(res instanceof ServerResponse) || res.writableEnded) {
            return;
          }

          res.statusCode = 502;
          res.setHeader("Content-Type", "application/json");
          res.end(
              JSON.stringify({
                message: "Downstream service is unavailable.",
                statusCode: 502,
              })
          );
        },
      },
    });

    return proxy as unknown as RequestHandler;
  }
}
