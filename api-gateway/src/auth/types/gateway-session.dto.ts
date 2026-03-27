import { LegacyUserType } from "./legacy-user.dto";

export interface GatewaySessionUserDto {
  id: number;
  status: boolean;
  userType?: LegacyUserType;
  email?: string | null;
  profile?: {
    firstName?: string;
    lastName?: string;
    dni?: string;
    phone?: string | null;
    degree?: string;
    job?: string | null;
    gender?: string;
  };
  role?: {
    id?: number;
    name?: string;
    hierarchy?: number;
  };
  offices?: Array<{
    officeId?: number;
    isOfficeManager?: boolean;
    office?: {
      id?: number;
      name?: string;
    };
  }>;
}
