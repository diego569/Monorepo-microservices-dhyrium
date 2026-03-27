import { useQuery } from "@tanstack/react-query"
import { getOrgTree } from "@/features/org-core/api/org-core.api"
import { orgCoreQueryKeys } from "@/features/org-core/api/query-keys"

export function useOrgTreeQuery(asOfDate?: string) {
  return useQuery({
    queryKey: orgCoreQueryKeys.tree(asOfDate),
    queryFn: () => getOrgTree(asOfDate),
  })
}
