import { useQuery } from "@tanstack/react-query"
import { getUnitMembers } from "@/features/org-core/api/org-core.api"
import { orgCoreQueryKeys } from "@/features/org-core/api/query-keys"

export function useUnitMembersQuery(unitId: string) {
  return useQuery({
    queryKey: orgCoreQueryKeys.unitMembers(unitId),
    queryFn: () => getUnitMembers(unitId),
    enabled: Boolean(unitId),
  })
}
