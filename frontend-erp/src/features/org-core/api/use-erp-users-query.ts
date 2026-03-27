import { useQuery } from "@tanstack/react-query"
import { getErpUsers } from "@/features/org-core/api/org-core.api"
import { orgCoreQueryKeys } from "@/features/org-core/api/query-keys"

export function useErpUsersQuery() {
  return useQuery({
    queryKey: orgCoreQueryKeys.erpUsers,
    queryFn: () => getErpUsers(),
  })
}
