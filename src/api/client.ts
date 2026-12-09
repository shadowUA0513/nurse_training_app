import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuth } from '../store/auth'
import type { ErrorResponse, TokensResponse } from './types'

export const API_URL: string = import.meta.env.VITE_API_URL ?? 'https://elearning-api.46-62-230-64.sslip.io/api/v1'

export const api = axios.create({ baseURL: API_URL, timeout: 30000 })

api.interceptors.request.use((config) => {
  const token = useAuth.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Refresh tokens are single-use and reusing an old one ends every session,
// so all requests that hit 401 together share one refresh call.
let refreshing: Promise<string | null> | null = null

export function refreshAccessToken(): Promise<string | null> {
  if (refreshing) return refreshing
  const { refreshToken, setTokens, clear } = useAuth.getState()
  if (!refreshToken) return Promise.resolve(null)
  refreshing = axios
    .post<TokensResponse>(`${API_URL}/auth/refresh`, { refresh_token: refreshToken })
    .then((res) => {
      setTokens(res.data)
      return res.data.access_token
    })
    .catch(() => {
      clear()
      return null
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

type RetryConfig = InternalAxiosRequestConfig & { _retried?: boolean }

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<ErrorResponse>) => {
    const config = error.config as RetryConfig | undefined
    const isAuthCall = config?.url?.startsWith('/auth/')
    if (error.response?.status === 401 && config && !config._retried && !isAuthCall) {
      config._retried = true
      const token = await refreshAccessToken()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
        return api(config)
      }
    }
    return Promise.reject(error)
  },
)

/** API error code, e.g. SUBSCRIPTION_REQUIRED; "NETWORK" when there was no response. */
export function errorCode(err: unknown): string {
  const e = err as AxiosError<ErrorResponse>
  if (e?.response?.data?.error?.code) return e.response.data.error.code
  if (e?.isAxiosError && !e.response) return 'NETWORK'
  return 'UNKNOWN'
}

export function errorDetails(err: unknown): Record<string, unknown> {
  return (err as AxiosError<ErrorResponse>)?.response?.data?.error?.details ?? {}
}

export function errorMessage(err: unknown): string {
  const e = err as AxiosError<ErrorResponse>
  return e?.response?.data?.error?.message ?? e?.message ?? String(err)
}
