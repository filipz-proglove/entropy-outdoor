import type { Role } from '../api/types'

export const isStaff = (role: Role) => role === 'admin' || role === 'guide'
