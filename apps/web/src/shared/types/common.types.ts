export const USER_ROLES = ['admin', 'operator', 'driver'] as const
export type UserRole = (typeof USER_ROLES)[number]

export interface UserProfile {
  id: string
  email: string
  fullName: string | null
  role: UserRole
  createdAt: Date
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface ApiError {
  code: string
  message: string
  details?: unknown
}

export type Tone = 'ok' | 'warn' | 'crit' | 'info' | 'violet' | 'neutral'
