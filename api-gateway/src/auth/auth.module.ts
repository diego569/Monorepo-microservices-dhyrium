import { Module } from "@nestjs/common";
import { HttpModule } from "@nestjs/axios";
import { AuthController } from "./controllers/auth.controller";
import { LegacyErpService } from "./services/legacy-erp.service";
import { SessionSanitizerService } from "./services/session-sanitizer.service";
import { AuthMiddleware } from "./middleware/auth.middleware";

@Module({
  imports: [HttpModule],
  controllers: [AuthController],
  providers: [LegacyErpService, SessionSanitizerService],
  exports: [HttpModule, LegacyErpService, SessionSanitizerService],
})
export class AuthModule {}
