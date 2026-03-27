export type OrganizationalUnitType =
  | "GERENCIA"
  | "OFICINA"
  | "GRUPO"
  | "ESPECIALIDAD"
  | "COMITE_TEMPORAL"

export type MembershipRole =
  | "GERENTE"
  | "JEFE"
  | "COORDINADOR"
  | "ESPECIALISTA"
  | "ASISTENTE"
  | "APOYO"

export type MembershipDisplayRole = MembershipRole | "GERENTE_GENERAL"

export interface Membership {
  id: string
  userId: number
  unitId: string
  role: MembershipRole
  startDate: string
  endDate: string | null
  isActive: boolean
  isPrimary?: boolean
  userName?: string
}

export interface OrganizationalUnit {
  id: string
  name: string
  type: OrganizationalUnitType
  parentId: string | null
  children: OrganizationalUnit[]
  codemap?: string | null
  isActive?: boolean
}

export interface CreateOrganizationalUnitPayload {
  name: string
  type: OrganizationalUnitType
  parentId?: string | null
  codemap?: string | null
}

export interface UpdateOrganizationalUnitPayload {
  unitId: string
  name?: string
  type?: OrganizationalUnitType
  parentId?: string | null
  codemap?: string | null
}

export interface MoveOrganizationalUnitPayload {
  unitId: string
  newParentId: string | null
}

export interface AssignMembershipPayload {
  userId: number
  unitId: string
  role: MembershipRole
  isPrimary?: boolean
  startDate: string
  endDate?: string | null
}

export interface UpdateMembershipPayload {
  membershipId: string
  unitId: string
  role?: MembershipRole
  isPrimary?: boolean
  startDate?: string
  endDate?: string | null
}

export interface OrgTreeNodeResponse {
  unit: Record<string, unknown>
  children: OrgTreeNodeResponse[]
}

export interface OrgTreeApiResponse {
  id: string
  name: string
  type: OrganizationalUnitType
  parentId: string | null
  codemap?: string | null
  isActive?: boolean
  children: OrgTreeApiResponse[]
}

export type MembershipsByUnit = Record<string, Membership[]>

export interface DirectoryRow {
  userId: number
  userName: string
  email: string | null
  userType: "INTERINO" | "REGULAR" | "REMOTO" | null
  officeNames: string[]
  primaryUnits: string[]
  secondaryUnits: string[]
  roles: MembershipRole[]
}

export interface ErpUserProfile {
  firstName: string
  lastName: string
  description?: string | null
}

export interface ErpUserOffice {
  isOfficeManager: boolean
  office: {
    id: number
    name: string
  }
}

export interface ErpUser {
  id: number
  status: boolean
  userType: "INTERINO" | "REGULAR" | "REMOTO" | null
  email: string | null
  profile: ErpUserProfile
  offices: ErpUserOffice[]
  role?: {
    name?: string
  }
}
