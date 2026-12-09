import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TokensResponse, User } from '../api/types'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: User | null
  setTokens: (t: TokensResponse) => void
  setUser: (u: User) => void
  clear: () => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      setTokens: (t) => set({ accessToken: t.access_token, refreshToken: t.refresh_token, user: t.user }),
      setUser: (user) => set({ user }),
      clear: () => set({ accessToken: null, refreshToken: null, user: null }),
    }),
    { name: 'nt_auth' },
  ),
)

export const useIsAuthed = () => useAuth((s) => !!s.refreshToken)
