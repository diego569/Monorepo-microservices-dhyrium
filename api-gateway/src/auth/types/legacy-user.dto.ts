export type LegacyUserType = "INTERINO" | "REGULAR" | "REMOTO";

export interface LegacyUserRawDto {
  id: number;
  status: boolean;
  userType?: LegacyUserType;
  email?: string | null;
  password?: string;
  roleId?: number;
  isAccessReception?: boolean;
  profile?: {
    id?: number;
    firstName?: string;
    lastName?: string;
    dni?: string;
    phone?: string | null;
    degree?: string;
    job?: string | null;
    gender?: string;
    userId?: number;
  };
  role?: {
    id?: number;
    name?: string;
    hierarchy?: number;
    menuPoints?: Array<{
      id?: number;
      typeRol?: string;
      menuId?: number;
    }>;
  };
  offices?: Array<{
    officeId?: number;
    isOfficeManager?: boolean;
    office?: {
      id?: number;
      name?: string;
      _count?: {
        users?: number;
      };
    };
  }>;
}
