import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"
import { getUnitMembers } from "@/features/org-core/api/org-core.api"
import { orgCoreQueryKeys } from "@/features/org-core/api/query-keys"
import type { Membership, MembershipsByUnit } from "@/features/org-core/types"

export function useDirectoryMembersQuery(unitIds: string[], asOfDate?: string) {
  const queries = useQueries({
    queries: unitIds.map((unitId) => ({
      queryKey: orgCoreQueryKeys.unitMembers(unitId, asOfDate),
      queryFn: () => getUnitMembers(unitId, asOfDate),
      enabled: Boolean(unitId),
    })),
  })

  const membershipsByUnit = useMemo<MembershipsByUnit>(() => {
    return unitIds.reduce<MembershipsByUnit>((acc, unitId, index) => {
      acc[unitId] = (queries[index]?.data as Membership[] | undefined) ?? []
      return acc
    }, {})
  }, [queries, unitIds])

  const isLoading = queries.some((query) => query.isLoading)
  const isError = queries.some((query) => query.isError)

  return {
    membershipsByUnit,
    isLoading,
    isError,
  }
}
