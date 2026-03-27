"use client"

import { useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuthStore } from "@/features/auth/store/use-auth-store"
import { redirectToLegacyLogin } from "@/features/auth/utils/redirect.utils"
import { extractLegacyJwtToken } from "@/features/auth/utils/token.utils"

export function AuthReceiverHandler() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const setToken = useAuthStore((state) => state.setToken)
  const setUser = useAuthStore((state) => state.setUser)
  const clearSession = useAuthStore((state) => state.clearSession)
  const hasProcessedRef = useRef(false)

  useEffect(() => {
    if (hasProcessedRef.current) {
      return
    }
    hasProcessedRef.current = true

    const token = extractLegacyJwtToken(searchParams)
    if (!token) {
      clearSession()
      redirectToLegacyLogin()
      return
    }

    setToken(token)
    setUser(null)
    router.replace("/")
  }, [clearSession, router, searchParams, setToken, setUser])

  return (
    <div className="max-w-xl rounded-xl border border-border bg-card p-8 text-center">
      <h1 className="text-2xl font-semibold text-card-foreground">Iniciando sesion</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Validando token de acceso y cargando perfil desde el API Gateway...
      </p>
    </div>
  )
}
