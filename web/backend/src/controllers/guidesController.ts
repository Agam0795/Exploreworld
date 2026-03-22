import { Request, Response, NextFunction } from 'express'
import { Guide } from '../models/Guide'
import { AuthRequest } from '../middleware/authenticate'
import { ok, created, paginated, notFound, badRequest } from '../utils/apiResponse'

export async function listGuides(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1')))
    const limit = Math.min(100, parseInt(String(req.query.limit || '20')))
    const skip = (page - 1) * limit
    const { city, language, specialty, available } = req.query

    const filter: Record<string, unknown> = { isActive: true }
    if (city) filter.city = { $regex: city, $options: 'i' }
    if (language) filter.languages = language
    if (specialty) filter.specialties = specialty
    if (available === 'true') filter.availability = true

    const [guides, total] = await Promise.all([
      Guide.find(filter).populate('userId', 'avatar').sort({ 'rating.avg': -1 }).skip(skip).limit(limit),
      Guide.countDocuments(filter),
    ])
    paginated(res, guides, total, page, limit)
  } catch (err) { next(err) }
}

export async function getGuide(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const g = await Guide.findOne({ _id: req.params.id, isActive: true }).populate('userId', 'avatar')
    if (!g) { notFound(res, 'Guide not found'); return }
    ok(res, g)
  } catch (err) { next(err) }
}

export async function createGuide(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, city } = req.body
    if (!name || !city) { badRequest(res, 'name and city are required'); return }
    const g = await Guide.create({ ...req.body, userId: req.user!.userId })
    created(res, g, 'Guide profile created')
  } catch (err) { next(err) }
}

export async function updateGuide(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const g = await Guide.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!g) { notFound(res, 'Guide not found'); return }
    ok(res, g, 'Guide updated')
  } catch (err) { next(err) }
}

export async function updateAvailability(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { availability } = req.body
    const g = await Guide.findByIdAndUpdate(req.params.id, { availability }, { new: true })
    if (!g) { notFound(res, 'Guide not found'); return }
    ok(res, g, 'Availability updated')
  } catch (err) { next(err) }
}

export async function deleteGuide(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Guide.findByIdAndUpdate(req.params.id, { isActive: false })
    ok(res, null, 'Guide deleted')
  } catch (err) { next(err) }
}
