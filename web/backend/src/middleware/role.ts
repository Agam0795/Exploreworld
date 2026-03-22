import { Response, NextFunction } from 'express'
import { AuthRequest } from './authenticate'
import { UserRole } from '../models/User'
import { forbidden } from '../utils/apiResponse'

// Role hierarchy — higher index = more privileged
const ROLE_HIERARCHY: UserRole[] = [
  'tourist', 'user', 'premium', 'guide', 'hotel_partner',
  'moderator', 'analyst', 'admin', 'super_admin',
]

function getRoleLevel(role: string): number {
  const idx = ROLE_HIERARCHY.indexOf(role as UserRole)
  return idx === -1 ? -1 : idx
}

/**
 * Require the authenticated user to have at least one of the listed roles.
 * Usage:  router.get('/admin-only', authenticate, requireRole('admin', 'super_admin'), handler)
 */
export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const userRole = req.user?.role
    if (!userRole) { forbidden(res, 'Not authenticated'); return }
    if (roles.includes(userRole as UserRole)) return next()
    forbidden(res, `Requires role: ${roles.join(' or ')}`)
  }
}

/**
 * Require the user's role level to be at least `minRole` in the hierarchy.
 * e.g. requireMinRole('analyst') allows analyst, admin, super_admin.
 */
export function requireMinRole(minRole: UserRole) {
  const minLevel = getRoleLevel(minRole)
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const userRole = req.user?.role
    if (!userRole) { forbidden(res, 'Not authenticated'); return }
    if (getRoleLevel(userRole) >= minLevel) return next()
    forbidden(res, `Requires minimum role: ${minRole}`)
  }
}
