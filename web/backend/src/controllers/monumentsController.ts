import { Request, Response, NextFunction } from 'express'
import { Monument } from '../models/Monument'
import { AuthRequest } from '../middleware/authenticate'
import { ok, created, paginated, notFound, badRequest } from '../utils/apiResponse'
import { getIO } from '../sockets'

export async function listMonuments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1')))
    const limit = Math.min(100, parseInt(String(req.query.limit || '20')))
    const skip = (page - 1) * limit
    const { city, category, featured, search } = req.query

    const filter: Record<string, unknown> = { isActive: true }
    if (city) filter['location.city'] = { $regex: city, $options: 'i' }
    if (category) filter.category = category
    if (featured === 'true') filter.isFeatured = true
    if (search) filter.$text = { $search: String(search) }

    const [monuments, total] = await Promise.all([
      Monument.find(filter).sort({ 'rating.avg': -1 }).skip(skip).limit(limit),
      Monument.countDocuments(filter),
    ])
    paginated(res, monuments, total, page, limit)
  } catch (err) { next(err) }
}

export async function getMonument(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const m = await Monument.findOne({ $or: [{ _id: req.params.id }, { slug: req.params.id }], isActive: true })
    if (!m) { notFound(res, 'Monument not found'); return }
    ok(res, m)
  } catch (err) { next(err) }
}

export async function createMonument(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, slug, location } = req.body
    if (!name || !slug || !location) { badRequest(res, 'name, slug and location are required'); return }
    const m = await Monument.create(req.body)
    created(res, m, 'Monument created')
  } catch (err) { next(err) }
}

export async function updateMonument(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const m = await Monument.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!m) { notFound(res, 'Monument not found'); return }
    ok(res, m, 'Monument updated')
  } catch (err) { next(err) }
}

export async function deleteMonument(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Monument.findByIdAndUpdate(req.params.id, { isActive: false })
    ok(res, null, 'Monument deleted')
  } catch (err) { next(err) }
}

/**
 * PATCH /api/v1/monuments/:id/capacity  — update current visitor count; fires crowd alert if threshold exceeded
 */
export async function updateCapacity(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { delta = 1 } = req.body  // +1 or -1
    const m = await Monument.findByIdAndUpdate(
      req.params.id,
      { $inc: { 'capacity.current': Number(delta) } },
      { new: true }
    )
    if (!m) { notFound(res, 'Monument not found'); return }

    // Emit crowd alert if threshold exceeded
    if (m.capacity.current >= m.capacity.alertThreshold) {
      const io = getIO()
      io?.of('/admin').emit('crowd:alert', {
        monumentId: String(m._id), monumentName: m.name,
        current: m.capacity.current, max: m.capacity.max, threshold: m.capacity.alertThreshold,
        timestamp: new Date().toISOString(),
      })
    }
    ok(res, m)
  } catch (err) { next(err) }
}
