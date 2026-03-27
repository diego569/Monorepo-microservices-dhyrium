import { MemberRole } from "../../domain/enums/member-role";

export type AssignUserToUnitDto = {
  userId: number;
  unitId: string;
  role: MemberRole;
  isPrimary?: boolean;
  startDate: Date;
};
