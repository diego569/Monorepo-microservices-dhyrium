import { Module } from "@nestjs/common";
import { ProxyMiddleware } from "./proxy.middleware";
import { ProxyService } from "./proxy.service";

@Module({
  providers: [ProxyService],
  exports: [ProxyService],
})
export class ProxyModule {}
