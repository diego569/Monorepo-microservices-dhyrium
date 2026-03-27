import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { OrgCoreModule } from "./org-core.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(OrgCoreModule);
  app.enableCors();
  const port = process.env.PORT || 3000;
  await app.listen(port);
}

void bootstrap();
