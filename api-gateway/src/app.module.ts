import { MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module";
import { AuthMiddleware } from "./auth/middleware/auth.middleware";
import { validateEnv } from "./config/env.validation";
import { HealthController } from "./health.controller";
import { ProxyModule } from "./proxy/proxy.module";
import { ProxyMiddleware } from "./proxy/proxy.middleware";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    AuthModule,
    ProxyModule,
  ],
  providers: [AuthMiddleware, ProxyMiddleware],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AuthMiddleware).forRoutes({
      path: "api/gateway/auth/me",
      method: RequestMethod.GET,
    });

    consumer.apply(AuthMiddleware, ProxyMiddleware).forRoutes(
      {
        path: "api/v1/org/(.*)",
        method: RequestMethod.ALL,
      },
      {
        path: "api/v1/meetings/(.*)",
        method: RequestMethod.ALL,
      }
    );
  }
}
