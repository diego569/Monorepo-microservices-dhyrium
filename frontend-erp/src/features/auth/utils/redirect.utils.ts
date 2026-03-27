const LEGACY_ERP_URL = process.env.NEXT_PUBLIC_LEGACY_ERP_URL ?? "http://legacy-erp.local"

export function getLegacyLoginUrl(): string {
  const explicitLoginUrl = process.env.NEXT_PUBLIC_LEGACY_LOGIN_URL
  if (explicitLoginUrl && explicitLoginUrl.trim().length > 0) {
    return explicitLoginUrl
  }
  return `${LEGACY_ERP_URL.replace(/\/+$/, "")}/#/login`
}

export function redirectToLegacyLogin(): void {
  if (typeof window === "undefined") {
    return
  }
  window.location.replace(getLegacyLoginUrl())
}
