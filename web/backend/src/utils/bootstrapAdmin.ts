import { User } from '../models/User'
import { logger } from './logger'

/**
 * Ensures a local admin account exists for development workflows.
 * This is disabled in production by default.
 */
export async function ensureDevAdminUser(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production'
  const enabled = process.env.ENABLE_DEV_ADMIN_BOOTSTRAP ?? (isProd ? 'false' : 'true')
  if (enabled !== 'true') return

  const email = (process.env.DEV_ADMIN_EMAIL || 'admin@exploreworld.com').toLowerCase().trim()
  const password = process.env.DEV_ADMIN_PASSWORD || 'Admin@123'
  const name = process.env.DEV_ADMIN_NAME || 'ExploreWorld Admin'
  const role = (process.env.DEV_ADMIN_ROLE || 'super_admin') as
    | 'moderator'
    | 'analyst'
    | 'admin'
    | 'super_admin'

  const existing = await User.findOne({ email }).select('_id role')
  if (existing) {
    logger.info(`🔐 Dev admin account ready: ${email} (${existing.role})`)
    return
  }

  await User.create({
    name,
    email,
    password,
    role,
    isVerified: true,
    isActive: true,
    preferredLanguage: 'en',
    preferredCurrency: 'INR',
  })

  logger.info(`🔐 Dev admin account created: ${email} / ${password}`)
}
