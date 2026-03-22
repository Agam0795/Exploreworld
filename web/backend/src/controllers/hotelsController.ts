import { Request, Response, NextFunction } from 'express'
import { Hotel } from '../models/Hotel'
import { AuthRequest } from '../middleware/authenticate'
import { ok, created, paginated, notFound, badRequest } from '../utils/apiResponse'

export async function listHotels(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1')))
    const limit = Math.min(100, parseInt(String(req.query.limit || '20')))
    const skip = (page - 1) * limit
    const { city, stars, minPrice, maxPrice, featured, search } = req.query

    const filter: Record<string, unknown> = { isActive: true }
    if (city) filter['location.city'] = { $regex: city, $options: 'i' }
    if (stars) filter.stars = parseInt(String(stars))
    if (featured === 'true') filter.isFeatured = true
    if (search) filter.$text = { $search: String(search) }
    if (minPrice || maxPrice) {
      const priceFilter: Record<string, number> = {}
      if (minPrice) priceFilter.$gte = parseInt(String(minPrice))
      if (maxPrice) priceFilter.$lte = parseInt(String(maxPrice))
      filter['rooms.price'] = priceFilter
    }

    const [hotels, total] = await Promise.all([
      Hotel.find(filter).sort({ 'rating.avg': -1 }).skip(skip).limit(limit),
      Hotel.countDocuments(filter),
    ])
    paginated(res, hotels, total, page, limit)
  } catch (err) { next(err) }
}

export async function getHotel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const h = await Hotel.findOne({ $or: [{ _id: req.params.id }, { slug: req.params.id }], isActive: true })
    if (!h) { notFound(res, 'Hotel not found'); return }
    ok(res, h)
  } catch (err) { next(err) }
}

export async function createHotel(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, slug, location } = req.body
    if (!name || !slug || !location) { badRequest(res, 'name, slug and location are required'); return }
    const h = await Hotel.create(req.body)
    created(res, h, 'Hotel created')
  } catch (err) { next(err) }
}

export async function updateHotel(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const h = await Hotel.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!h) { notFound(res, 'Hotel not found'); return }
    ok(res, h, 'Hotel updated')
  } catch (err) { next(err) }
}

export async function deleteHotel(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Hotel.findByIdAndUpdate(req.params.id, { isActive: false })
    ok(res, null, 'Hotel deleted')
  } catch (err) { next(err) }
}
