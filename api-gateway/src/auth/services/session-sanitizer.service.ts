import { Injectable, UnauthorizedException } from "@nestjs/common";
import { GatewaySessionUserDto } from "../types/gateway-session.dto";
import { LegacyUserRawDto } from "../types/legacy-user.dto";

@Injectable()
export class SessionSanitizerService {
  sanitize(raw: LegacyUserRawDto): GatewaySessionUserDto {
    if (!raw || typeof raw.id !== "number") {
      throw new UnauthorizedException("Legacy user payload is invalid.");
    }

    return {
      id: raw.id,
      status: Boolean(raw.status),
      userType: raw.userType,
      email: raw.email ?? null,
      profile: raw.profile
        ? {
            firstName: raw.profile.firstName,
            lastName: raw.profile.lastName,
            dni: raw.profile.dni,
            phone: raw.profile.phone ?? null,
            degree: raw.profile.degree,
            job: raw.profile.job ?? null,
            gender: raw.profile.gender,
          }
        : undefined,
      role: raw.role
        ? {
            id: raw.role.id,
            name: raw.role.name,
            hierarchy: raw.role.hierarchy,
          }
        : undefined,
      offices: Array.isArray(raw.offices)
        ? raw.offices.map((office) => ({
            officeId: office.officeId,
            isOfficeManager: office.isOfficeManager,
            office: office.office
              ? {
                  id: office.office.id,
                  name: office.office.name,
                }
              : undefined,
          }))
        : [],
    };
  }
}
