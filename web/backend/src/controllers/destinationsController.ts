import { Request, Response, NextFunction } from 'express'
import { Destination } from '../models/Destination'
import { AuthRequest } from '../middleware/authenticate'
import { ok, created, paginated, notFound, badRequest } from '../utils/apiResponse'

export async function listDestinations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1')))
    const limit = Math.min(100, parseInt(String(req.query.limit || '20')))
    const skip = (page - 1) * limit
    const { search, category, mood, season, budgetTier, country, featured, trending } = req.query

    const filter: Record<string, unknown> = { isActive: true }
    if (category) filter.category = category
    if (mood) filter.mood = mood
    if (season) filter.season = season
    if (budgetTier) filter.budgetTier = budgetTier
    if (country) filter.country = { $regex: country, $options: 'i' }
    if (featured === 'true') filter.isFeatured = true
    if (trending === 'true') filter.isTrending = true
    if (search) filter.$text = { $search: String(search) }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sort: any = search ? { score: { $meta: 'textScore' } } : { 'rating.avg': -1 }
    const [destinations, total] = await Promise.all([
      Destination.find(filter).sort(sort).skip(skip).limit(limit),
      Destination.countDocuments(filter),
    ])
    paginated(res, destinations, total, page, limit)
  } catch (err) { next(err) }
}

export async function getDestination(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const d = await Destination.findOne({ $or: [{ _id: req.params.id }, { slug: req.params.id }], isActive: true })
    if (!d) { notFound(res, 'Destination not found'); return }
    ok(res, d)
  } catch (err) { next(err) }
}

export async function createDestination(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, slug, description, country, location } = req.body
    if (!name || !slug || !description || !country || !location) {
      badRequest(res, 'name, slug, description, country and location are required'); return
    }
    const d = await Destination.create(req.body)
    created(res, d, 'Destination created')
  } catch (err) { next(err) }
}

export async function updateDestination(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const d = await Destination.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!d) { notFound(res, 'Destination not found'); return }
    ok(res, d, 'Destination updated')
  } catch (err) { next(err) }
}

export async function deleteDestination(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Destination.findByIdAndUpdate(req.params.id, { isActive: false })
    ok(res, null, 'Destination deleted')
  } catch (err) { next(err) }
}
