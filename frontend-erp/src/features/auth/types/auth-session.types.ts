export type AuthUserType = "INTERINO" | "REGULAR" | "REMOTO"

export interface AuthSessionUser {
  id: number
  status: boolean
  userType?: AuthUserType
  email?: string | null
  profile?: {
    firstName?: string
    lastName?: string
    dni?: string
    phone?: string | null
    degree?: string
    job?: string | null
    gender?: string
  }
  role?: {
    id?: number
    name?: string
    hierarchy?: number
  }
  offices?: Array<{
    officeId?: number
    isOfficeManager?: boolean
    office?: {
      id?: number
      name?: string
    }
  }>
}

export interface GatewayApiError {
  message: string
  status?: number
  data?: unknown
}
