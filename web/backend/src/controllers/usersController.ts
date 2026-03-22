import { Response, NextFunction } from 'express'
import { User } from '../models/User'
import { AuthRequest } from '../middleware/authenticate'
import { ok, paginated, notFound, forbidden, conflict, badRequest } from '../utils/apiResponse'

/**
 * GET /api/v1/users  — admin only, paginated
 */
export async function listUsers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1')))
    const limit = Math.min(100, parseInt(String(req.query.limit || '20')))
    const skip = (page - 1) * limit
    const { search, role } = req.query

    const filter: Record<string, unknown> = { deletedAt: null }
    if (role) filter.role = role
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ]

    const [users, total] = await Promise.all([
      User.find(filter).select('-password -fcmToken').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ])
    paginated(res, users, total, page, limit)
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/users/:id
 */
export async function getUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.params.id).select('-password -fcmToken')
    if (!user || user.deletedAt) { notFound(res, 'User not found'); return }
    ok(res, user)
  } catch (err) { next(err) }
}

/**
 * PUT /api/v1/users/:id — update role or status (admin only)
 */
export async function updateUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const allowedFields = ['role', 'isActive', 'isVerified', 'preferredLanguage', 'preferredCurrency']
    const updates: Record<string, unknown> = {}
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field]
    }
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password -fcmToken')
    if (!user) { notFound(res, 'User not found'); return }
    ok(res, user, 'User updated')
  } catch (err) { next(err) }
}

/**
 * DELETE /api/v1/users/:id — soft delete
 */
export async function deleteUser(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (String(req.params.id) === req.user!.userId) { forbidden(res, 'Cannot delete your own account'); return }
    const user = await User.findByIdAndUpdate(req.params.id, { deletedAt: new Date(), isActive: false }, { new: true })
    if (!user) { notFound(res, 'User not found'); return }
    ok(res, null, 'User deleted')
  } catch (err) { next(err) }
}

export { conflict, badRequest }
