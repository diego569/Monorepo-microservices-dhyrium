import { Controller, Get, Req, UnauthorizedException } from "@nestjs/common";
import { Request } from "express";
import { getGatewayUserContext } from "../../common/types/gateway-request";
import { GatewaySessionUserDto } from "../types/gateway-session.dto";

@Controller("api/gateway/auth")
export class AuthController {
  @Get("me")
  getMe(@Req() req: Request): GatewaySessionUserDto {
    const user = getGatewayUserContext(req);
    if (!user) {
      throw new UnauthorizedException("Missing authenticated user context.");
    }
    return user;
  }
}
