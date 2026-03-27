import { MemberRole } from "../enums/member-role";

export type MembershipProps = {
  id: string;
  userId: number;
  unitId: string;
  role: MemberRole;
  isPrimary: boolean;
  startDate: Date;
  endDate?: Date | null;
};

export class Membership {
  private _id: string;
  private _userId: number;
  private _unitId: string;
  private _role: MemberRole;
  private _isPrimary: boolean;
  private _startDate: Date;
  private _endDate: Date | null;

  constructor(props: MembershipProps) {
    if (props.endDate && props.endDate < props.startDate) {
      throw new Error("endDate cannot be earlier than startDate");
    }

    this._id = props.id;
    this._userId = props.userId;
    this._unitId = props.unitId;
    this._role = props.role;
    this._isPrimary = props.isPrimary;
    this._startDate = props.startDate;
    this._endDate = props.endDate ?? null;
  }

  get id(): string {
    return this._id;
  }

  get userId(): number {
    return this._userId;
  }

  get unitId(): string {
    return this._unitId;
  }

  get role(): MemberRole {
    return this._role;
  }

  get isPrimary(): boolean {
    return this._isPrimary;
  }

  get startDate(): Date {
    return this._startDate;
  }

  get endDate(): Date | null {
    return this._endDate;
  }

  terminate(endDate: Date): void {
    if (endDate < this._startDate) {
      throw new Error("endDate cannot be earlier than startDate");
    }

    this._endDate = endDate;
  }

  updateDetails(props: {
    role?: MemberRole;
    isPrimary?: boolean;
    startDate?: Date;
    endDate?: Date | null;
  }): void {
    const nextStartDate = props.startDate ?? this._startDate;
    const nextEndDate =
      props.endDate === undefined
        ? this._endDate
        : props.endDate;

    if (nextEndDate && nextEndDate < nextStartDate) {
      throw new Error("endDate cannot be earlier than startDate");
    }

    if (props.role !== undefined) {
      this._role = props.role;
    }

    if (props.isPrimary !== undefined) {
      this._isPrimary = props.isPrimary;
    }

    this._startDate = nextStartDate;
    this._endDate = nextEndDate ?? null;
  }
}
