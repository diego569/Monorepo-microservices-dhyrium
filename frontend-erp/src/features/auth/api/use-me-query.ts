import { useQuery } from "@tanstack/react-query"
import { getMe } from "@/features/auth/api/auth.api"
import { authQueryKeys } from "@/features/auth/api/query-keys"
import type { AuthSessionUser, GatewayApiError } from "@/features/auth/types/auth-session.types"

export function useMeQuery(enabled = true) {
  return useQuery<AuthSessionUser, GatewayApiError>({
    queryKey: authQueryKeys.me,
    queryFn: getMe,
    enabled,
  })
}
