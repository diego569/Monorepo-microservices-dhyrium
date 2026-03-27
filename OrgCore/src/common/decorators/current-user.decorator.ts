import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { GatewayUserContext } from "../types/gateway-user-context";

export type CurrentUserPayload = GatewayUserContext;

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserPayload | undefined => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as CurrentUserPayload | undefined;
  }
);
