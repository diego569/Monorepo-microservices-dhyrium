import type {
  AssignMembershipPayload,
  CreateOrganizationalUnitPayload,
  ErpUser,
  Membership,
  MoveOrganizationalUnitPayload,
  OrgTreeApiResponse,
  OrganizationalUnit,
  UpdateMembershipPayload,
  UpdateOrganizationalUnitPayload,
} from "@/features/org-core/types"
import { httpClient } from "@/lib/http/client"
import { sampleErpUsers, sampleMembershipsByUnit, sampleOrgTree } from "@/features/org-core/utils/mock-data"
import { collectUnitIds, findUnitById } from "@/features/org-core/utils/tree"

const MOCK_LATENCY_MS = 800
const USE_ORG_MOCKS = process.env.NEXT_PUBLIC_USE_ORG_MOCKS === "true"
const ORG_ROOT_ID = process.env.NEXT_PUBLIC_ORG_ROOT_ID

type LegacyOrgTreeApiResponse = {
  unit: {
    _id: string
    _name: string
    _type: OrganizationalUnit["type"]
    _parentId: string | null
    _codemap?: string | null
    _isActive?: boolean
  }
  children: LegacyOrgTreeApiResponse[]
}

type LegacyMembershipApiResponse = {
  _id: string
  _userId: number
  _unitId: string
  _role: Membership["role"]
  _isPrimary: boolean
  _startDate: string
  _endDate: string | null
}

function wait<T>(value: T, latency = MOCK_LATENCY_MS): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), latency)
  })
}

function normalizeOrgTree(tree: OrgTreeApiResponse | LegacyOrgTreeApiResponse): OrganizationalUnit {
  if ("unit" in tree) {
    return {
      id: tree.unit._id,
      name: tree.unit._name,
      type: tree.unit._type,
      parentId: tree.unit._parentId ?? null,
      codemap: tree.unit._codemap ?? null,
      isActive: tree.unit._isActive ?? true,
      children: (tree.children ?? []).map((child) => normalizeOrgTree(child)),
    }
  }

  return {
    id: tree.id,
    name: tree.name,
    type: tree.type,
    parentId: tree.parentId ?? null,
    codemap: tree.codemap ?? null,
    isActive: tree.isActive,
    children: (tree.children ?? []).map((child) => normalizeOrgTree(child)),
  }
}

function normalizeMembership(member: Membership | LegacyMembershipApiResponse): Membership {
  const normalized: Membership =
    "_id" in member
      ? {
          id: member._id,
          userId: member._userId,
          unitId: member._unitId,
          role: member._role,
          isPrimary: member._isPrimary,
          startDate: member._startDate,
          endDate: member._endDate,
          isActive: true,
        }
      : member

  const now = Date.now()
  const startsBeforeOrAt = new Date(normalized.startDate).getTime() <= now
  const hasNoEnd = !normalized.endDate
  const endsAfterOrAt = hasNoEnd || new Date(normalized.endDate as string).getTime() >= now
  const isActive = startsBeforeOrAt && endsAfterOrAt

  return {
    ...normalized,
    isActive: normalized.isActive ?? isActive,
  }
}

function toComparableDate(value: string): number {
  return new Date(value).getTime()
}

function isMembershipActiveAtDate(member: Membership, asOfDate?: string): boolean {
  if (!asOfDate) {
    return member.isActive
  }

  const target = new Date(`${asOfDate}T23:59:59`).getTime()
  const startsBeforeOrAt = toComparableDate(member.startDate) <= target
  const hasNoEnd = !member.endDate
  const endTime = member.endDate ? toComparableDate(member.endDate) : Number.POSITIVE_INFINITY
  const endsAfterOrAt = hasNoEnd || endTime >= target

  return startsBeforeOrAt && endsAfterOrAt
}

export async function getOrgTree(_asOfDate?: string): Promise<OrganizationalUnit> {
  if (!USE_ORG_MOCKS) {
    if (!ORG_ROOT_ID) {
      throw new Error("NEXT_PUBLIC_ORG_ROOT_ID is required when NEXT_PUBLIC_USE_ORG_MOCKS is not true.")
    }
    const response = await httpClient.get<OrgTreeApiResponse | LegacyOrgTreeApiResponse>("/api/v1/org/tree", {
      params: {
        rootId: ORG_ROOT_ID,
        date: _asOfDate,
      },
    })
    return normalizeOrgTree(response.data)
  }
  return wait(sampleOrgTree)
}

export async function getUnitMembers(unitId: string, asOfDate?: string): Promise<Membership[]> {
  if (!unitId) {
    return []
  }

  if (!USE_ORG_MOCKS) {
    const response = await httpClient.get<Array<Membership | LegacyMembershipApiResponse>>(
      `/api/v1/org/units/${unitId}/members`,
      {
        params: asOfDate ? { date: asOfDate } : undefined,
      },
    )
    return response.data.map((member) => normalizeMembership(member))
  }
  const members = sampleMembershipsByUnit[unitId] ?? []
  const filtered = members.filter((member) => isMembershipActiveAtDate(member, asOfDate))
  return wait(filtered)
}

export async function getErpUsers(): Promise<ErpUser[]> {
  if (!USE_ORG_MOCKS) {
    const response = await httpClient.get<ErpUser[]>("/api/v1/org/users/active")
    return response.data
  }
  return wait(sampleErpUsers.filter((user) => user.status))
}

export async function createOrganizationalUnit(payload: CreateOrganizationalUnitPayload) {
  if (!USE_ORG_MOCKS) {
    const response = await httpClient.post<OrganizationalUnit>("/api/v1/org/units", payload)
    return response.data
  }
  const created = {
    id: `mock-unit-${Date.now()}`,
    name: payload.name,
    type: payload.type,
    parentId: payload.parentId ?? null,
    children: [],
  }
  return wait(created)
}

export async function moveOrganizationalUnit(payload: MoveOrganizationalUnitPayload) {
  if (!payload.unitId) {
    throw new Error("Missing unitId for move operation.")
  }

  if (!USE_ORG_MOCKS) {
    const response = await httpClient.patch(`/api/v1/org/units/${payload.unitId}/move`, {
      newParentId: payload.newParentId,
    })
    return response.data
  }
  const unit = findUnitById(sampleOrgTree, payload.unitId)
  return wait({
    moved: Boolean(unit),
    unitId: payload.unitId,
    newParentId: payload.newParentId,
  })
}

export async function updateOrganizationalUnit(payload: UpdateOrganizationalUnitPayload) {
  if (!payload.unitId) {
    throw new Error("Missing unitId for update operation.")
  }

  if (!USE_ORG_MOCKS) {
    const response = await httpClient.patch(`/api/v1/org/units/${payload.unitId}`, {
      name: payload.name,
      type: payload.type,
      codemap: payload.codemap,
    })
    return response.data
  }
  return wait({
    updated: true,
    ...payload,
  })
}

export async function deleteOrganizationalUnit(unitId: string) {
  if (!unitId) {
    throw new Error("Missing unitId for delete operation.")
  }

  if (!USE_ORG_MOCKS) {
    const response = await httpClient.delete(`/api/v1/org/units/${unitId}`)
    return response.data
  }

  return wait({ ok: true })
}

export async function assignMembership(payload: AssignMembershipPayload) {
  if (!USE_ORG_MOCKS) {
    const response = await httpClient.post("/api/v1/org/memberships", payload)
    return normalizeMembership(response.data as Membership)
  }

  return wait({
    id: `mock-membership-${Date.now()}`,
    ...payload,
  })
}

export async function updateMembership(payload: UpdateMembershipPayload) {
  if (!payload.membershipId) {
    throw new Error("Missing membershipId for update operation.")
  }

  if (!USE_ORG_MOCKS) {
    const response = await httpClient.patch(`/api/v1/org/memberships/${payload.membershipId}`, {
      role: payload.role,
      isPrimary: payload.isPrimary,
      startDate: payload.startDate,
      endDate: payload.endDate,
    })
    return normalizeMembership(response.data as Membership)
  }

  return wait({
    id: payload.membershipId,
    userId: 0,
    unitId: payload.unitId,
    role: payload.role ?? "APOYO",
    isPrimary: payload.isPrimary ?? false,
    startDate: payload.startDate ?? new Date().toISOString(),
    endDate: payload.endDate ?? null,
    isActive: true,
  })
}

export async function deleteMembership(payload: { membershipId: string; unitId: string }) {
  if (!payload.membershipId) {
    throw new Error("Missing membershipId for delete operation.")
  }

  if (!USE_ORG_MOCKS) {
    const response = await httpClient.delete(`/api/v1/org/memberships/${payload.membershipId}`)
    return response.data
  }

  return wait({ ok: true })
}

export async function getAllMembersByUnit(asOfDate?: string) {
  const unitIds = collectUnitIds(sampleOrgTree)
  const result = unitIds.reduce<Record<string, Membership[]>>((acc, unitId) => {
    const members = sampleMembershipsByUnit[unitId] ?? []
    acc[unitId] = members.filter((member) => isMembershipActiveAtDate(member, asOfDate))
    return acc
  }, {})

  return wait(result)
}
