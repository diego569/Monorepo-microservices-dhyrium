type SearchParamsReader = {
  get: (name: string) => string | null
}

export function extractLegacyJwtToken(searchParams: SearchParamsReader): string | null {
  const token = searchParams.get("token")?.trim()
  if (!token) {
    return null
  }
  return token
}
