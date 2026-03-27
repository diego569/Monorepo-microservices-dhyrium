export type GatewayUserContext = {
  id: number;
  role?: {
    name?: string;
    hierarchy?: number;
  };
  profile?: {
    firstName?: string;
    lastName?: string;
    dni?: string;
    phone?: string | null;
    degree?: string;
    job?: string | null;
    gender?: string;
  };
  status?: boolean;
  userType?: "INTERINO" | "REGULAR" | "REMOTO";
  email?: string | null;
};
