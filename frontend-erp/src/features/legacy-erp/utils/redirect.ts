"use client"

import { useCallback } from "react"
import { getLegacyErpUrl } from "@/features/legacy-erp/utils/get-legacy-erp-url"

export function redirectToLegacyErp(token?: string) {
  const baseUrl = getLegacyErpUrl()

  if (!token) {
    window.location.href = baseUrl
    return
  }

  const url = new URL(baseUrl)
  url.searchParams.set("token", token)
  window.location.href = url.toString()
}

export function useLegacyErpRedirect() {
  return useCallback((token?: string) => {
    redirectToLegacyErp(token)
  }, [])
}
