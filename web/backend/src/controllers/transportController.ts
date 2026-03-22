import { Request, Response, NextFunction } from 'express'
import { Transport } from '../models/Transport'
import { AuthRequest } from '../middleware/authenticate'
import { ok, created, paginated, notFound, badRequest } from '../utils/apiResponse'

export async function listTransport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1')))
    const limit = Math.min(100, parseInt(String(req.query.limit || '20')))
    const skip = (page - 1) * limit
    const { from, to, type, date } = req.query

    const filter: Record<string, unknown> = { isActive: true }
    if (from) filter['from.city'] = { $regex: from, $options: 'i' }
    if (to) filter['to.city'] = { $regex: to, $options: 'i' }
    if (type) filter.type = type
    if (date) {
      const d = new Date(String(date))
      const next = new Date(d); next.setDate(d.getDate() + 1)
      filter.departure = { $gte: d, $lt: next }
    }

    const [transport, total] = await Promise.all([
      Transport.find(filter).sort({ departure: 1 }).skip(skip).limit(limit),
      Transport.countDocuments(filter),
    ])
    paginated(res, transport, total, page, limit)
  } catch (err) { next(err) }
}

export async function getTransport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const t = await Transport.findOne({ _id: req.params.id, isActive: true })
    if (!t) { notFound(res, 'Transport not found'); return }
    ok(res, t)
  } catch (err) { next(err) }
}

export async function createTransport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { type, name, from, to, departure, arrival, durationMinutes, pricing } = req.body
    if (!type || !name || !from || !to || !departure || !arrival || !durationMinutes || !pricing) {
      badRequest(res, 'All required transport fields must be provided'); return
    }
    const t = await Transport.create(req.body)
    created(res, t, 'Transport created')
  } catch (err) { next(err) }
}

export async function updateTransport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const t = await Transport.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!t) { notFound(res, 'Transport not found'); return }
    ok(res, t, 'Transport updated')
  } catch (err) { next(err) }
}

export async function deleteTransport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Transport.findByIdAndUpdate(req.params.id, { isActive: false })
    ok(res, null, 'Transport deleted')
  } catch (err) { next(err) }
}
