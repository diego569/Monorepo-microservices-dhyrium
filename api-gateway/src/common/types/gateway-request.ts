import { Request } from "express";
import { GatewaySessionUserDto } from "../../auth/types/gateway-session.dto";
import { REQUEST_TOKEN_KEY, REQUEST_USER_CONTEXT_KEY } from "../constants/header.constants";

type MutableGatewayRequest = Request & {
  [REQUEST_USER_CONTEXT_KEY]?: GatewaySessionUserDto;
  [REQUEST_TOKEN_KEY]?: string;
};

export function setGatewayUserContext(request: Request, user: GatewaySessionUserDto): void {
  (request as MutableGatewayRequest)[REQUEST_USER_CONTEXT_KEY] = user;
}

export function getGatewayUserContext(request: Request): GatewaySessionUserDto | undefined {
  return (request as MutableGatewayRequest)[REQUEST_USER_CONTEXT_KEY];
}

export function setGatewayToken(request: Request, token: string): void {
  (request as MutableGatewayRequest)[REQUEST_TOKEN_KEY] = token;
}

export function getGatewayToken(request: Request): string | undefined {
  return (request as MutableGatewayRequest)[REQUEST_TOKEN_KEY];
}
