import { MemberRole } from "../../domain/enums/member-role";

export type UpdateMembershipDto = {
  role?: MemberRole;
  isPrimary?: boolean;
  startDate?: Date;
  endDate?: Date | null;
};
