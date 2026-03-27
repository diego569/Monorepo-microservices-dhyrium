import { Module } from "@nestjs/common";
import { ProxyMiddleware } from "./proxy.middleware";
import { ProxyService } from "./proxy.service";

@Module({
  providers: [ProxyService, ProxyMiddleware],
  exports: [ProxyMiddleware],
})
export class ProxyModule {}
