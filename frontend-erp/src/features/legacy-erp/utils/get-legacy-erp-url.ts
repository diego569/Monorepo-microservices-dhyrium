export function getLegacyErpUrl(): string {
  return process.env.NEXT_PUBLIC_LEGACY_ERP_URL ?? "http://legacy-erp.local"
}
