"use client"

import { useEffect, useMemo } from "react"
import { usePathname } from "next/navigation"
import { useMeQuery } from "@/features/auth/api/use-me-query"
import { useAuthStore } from "@/features/auth/store/use-auth-store"
import type { GatewayApiError } from "@/features/auth/types/auth-session.types"
import { redirectToLegacyLogin } from "@/features/auth/utils/redirect.utils"

const PUBLIC_PATHS = ["/auth-receiver"]

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.includes(pathname)
}

export function AuthSessionBootstrap() {
  const pathname = usePathname()
  const token = useAuthStore((state) => state.token)
  const isHydrated = useAuthStore((state) => state.isHydrated)
  const setUser = useAuthStore((state) => state.setUser)
  const clearSession = useAuthStore((state) => state.clearSession)
  const path = pathname ?? "/"
  const isPublic = useMemo(() => isPublicPath(path), [path])

  const meQuery = useMeQuery(Boolean(token) && isHydrated && !isPublic)

  useEffect(() => {
    if (!isHydrated) {
      return
    }
    if (!token && !isPublic) {
      clearSession()
      redirectToLegacyLogin()
    }
  }, [clearSession, isHydrated, isPublic, token])

  useEffect(() => {
    if (meQuery.data) {
      setUser(meQuery.data)
    }
  }, [meQuery.data, setUser])

  useEffect(() => {
    if (!meQuery.isError) {
      return
    }

    const status = (meQuery.error as GatewayApiError | null)?.status
    if (status === 401 || status === 403) {
      clearSession()
      redirectToLegacyLogin()
    }
  }, [clearSession, meQuery.error, meQuery.isError])

  return null
}
