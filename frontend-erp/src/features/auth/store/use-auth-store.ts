"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type { AuthSessionUser } from "@/features/auth/types/auth-session.types"

const LEGACY_TOKEN_STORAGE_KEY = "org_auth_token"

function syncLegacyTokenStorage(token: string | null) {
  if (typeof window === "undefined") {
    return
  }

  if (!token) {
    window.localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY)
    return
  }

  window.localStorage.setItem(LEGACY_TOKEN_STORAGE_KEY, token)
}

interface AuthState {
  token: string | null
  user: AuthSessionUser | null
  isHydrated: boolean
  setHydrated: (value: boolean) => void
  setToken: (token: string) => void
  setUser: (user: AuthSessionUser | null) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isHydrated: false,
      setHydrated: (value) => set({ isHydrated: value }),
      setToken: (token) =>
        set(() => {
          const normalized = token.trim()
          const nextToken = normalized.length > 0 ? normalized : null
          syncLegacyTokenStorage(nextToken)
          return {
            token: nextToken,
          }
        }),
      setUser: (user) => set({ user }),
      clearSession: () =>
        set(() => {
          syncLegacyTokenStorage(null)
          return {
            token: null,
            user: null,
          }
        }),
    }),
    {
      name: "frontend-erp-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        syncLegacyTokenStorage(state?.token ?? null)
        state?.setHydrated(true)
      },
    },
  ),
)
