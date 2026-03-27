"use client"

import { Button } from "@/components/ui/button"
import { useLegacyErpRedirect } from "@/features/legacy-erp/utils/redirect"

interface LegacyErpRedirectButtonProps {
  token?: string
  label?: string
}

export function LegacyErpRedirectButton({
  token,
  label = "Abrir ERP Legacy",
}: LegacyErpRedirectButtonProps) {
  const redirect = useLegacyErpRedirect()

  return (
    <Button variant="outline" onClick={() => redirect(token)}>
      {label}
    </Button>
  )
}
