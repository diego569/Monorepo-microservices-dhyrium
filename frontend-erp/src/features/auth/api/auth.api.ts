import { httpClient } from "@/lib/http/client"
import type { AuthSessionUser } from "@/features/auth/types/auth-session.types"

export async function getMe(): Promise<AuthSessionUser> {
  const response = await httpClient.get<AuthSessionUser>("/api/gateway/auth/me")
  return response.data
}
