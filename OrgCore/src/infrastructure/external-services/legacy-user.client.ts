import { Injectable } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { ConfigService } from "@nestjs/config";
import { firstValueFrom } from "rxjs";

export type LegacyUserProfile = {
  id: number;
  status?: boolean;
  userType?: "INTERINO" | "REGULAR" | "REMOTO";
  email?: string | null;
  profile?: {
    firstName?: string;
    lastName?: string;
  };
  name?: string;
  dni?: string;
  role?: {
    id?: number;
    hierarchy?: number;
    name?: string;
  };
  offices?: unknown;
};

@Injectable()
export class LegacyUserClient {
  private readonly baseUrl: string;
  private readonly serviceToken: string;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService
  ) {
    this.baseUrl = this.config.get<string>("LEGACY_BASE_URL") ?? "";
    this.serviceToken = this.config.get<string>("LEGACY_AUTH_TOKEN") ?? "";
  }

  async getUser(id: number, authHeader?: string): Promise<LegacyUserProfile> {
    const url = `${this.baseUrl}/api/v1/users/${id}`;
    const tokenHeader = authHeader ?? (this.serviceToken ? `Bearer ${this.serviceToken}` : undefined);
    const res = await firstValueFrom(
      this.http.get(url, {
        headers: tokenHeader ? { Authorization: tokenHeader } : undefined,
      })
    );
    return res.data as LegacyUserProfile;
  }

  async getActiveUsers(authHeader?: string): Promise<LegacyUserProfile[]> {
    const url = `${this.baseUrl}/api/v1/users`;
    const tokenHeader = authHeader ?? (this.serviceToken ? `Bearer ${this.serviceToken}` : undefined);
    const res = await firstValueFrom(
      this.http.get(url, {
        headers: tokenHeader ? { Authorization: tokenHeader } : undefined,
      })
    );

    const users = (res.data as LegacyUserProfile[]) ?? [];
    return users.filter((user) => user.status !== false);
  }
}
