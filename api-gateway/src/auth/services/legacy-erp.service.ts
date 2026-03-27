import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { ConfigService } from "@nestjs/config";
import { AxiosError } from "axios";
import { firstValueFrom } from "rxjs";
import { GatewaySessionUserDto } from "../types/gateway-session.dto";
import { LegacyUserRawDto } from "../types/legacy-user.dto";
import { SessionSanitizerService } from "./session-sanitizer.service";

@Injectable()
export class LegacyErpService {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
    private readonly sanitizer: SessionSanitizerService
  ) {
    this.baseUrl = (this.config.get<string>("LEGACY_BASE_URL") ?? "").replace(/\/+$/, "");
    this.timeoutMs = Number(this.config.get<string>("LEGACY_USER_TIMEOUT_MS") ?? 3500);
  }

  async getHydratedUser(userId: number, bearerToken: string): Promise<GatewaySessionUserDto> {
    const url = `${this.baseUrl}/api/v1/users/${userId}`;

    try {
      const response = await firstValueFrom(
        this.http.get<LegacyUserRawDto>(url, {
          timeout: this.timeoutMs,
          headers: {
            Authorization: `Bearer ${bearerToken}`,
          },
        })
      );

      const sanitized = this.sanitizer.sanitize(response.data);
      if (!sanitized.status) {
        throw new UnauthorizedException("Legacy user is inactive.");
      }

      return sanitized;
    } catch (error) {
      this.handleLegacyError(error);
    }
  }

  private handleLegacyError(error: unknown): never {
    if (!(error instanceof AxiosError)) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadGatewayException("Legacy ERP request failed.");
    }

    const status = error.response?.status;
    if (status === 401 || status === 403 || status === 404) {
      throw new UnauthorizedException("Legacy token rejected or user not found.");
    }

    if (error.code === "ECONNABORTED") {
      throw new ServiceUnavailableException("Legacy ERP timeout while hydrating user.");
    }

    if (!status) {
      throw new ServiceUnavailableException("Legacy ERP is unavailable.");
    }

    throw new BadGatewayException(`Legacy ERP error (${status}).`);
  }
}
