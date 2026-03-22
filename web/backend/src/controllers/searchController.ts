import { Request, Response, NextFunction } from 'express'
import { Destination } from '../models/Destination'
import { Monument } from '../models/Monument'
import { Hotel } from '../models/Hotel'
import { Guide } from '../models/Guide'
import { ok, badRequest } from '../utils/apiResponse'

const ALLOWED_TYPES = ['all', 'destinations', 'monuments', 'hotels', 'guides']

/**
 * GET /api/v1/search?q=taj+mahal&type=all&limit=10
 */
export async function globalSearch(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = String(req.query.q || '').trim()
    if (!q || q.length < 2) { badRequest(res, 'Query must be at least 2 characters'); return }

    const type = String(req.query.type || 'all')
    if (!ALLOWED_TYPES.includes(type)) { badRequest(res, `type must be one of: ${ALLOWED_TYPES.join(', ')}`); return }

    const limit = Math.min(20, parseInt(String(req.query.limit || '10')))
    const regex = { $regex: q, $options: 'i' }

    const searches: Promise<{ type: string; results: unknown[] }>[] = []

    if (type === 'all' || type === 'destinations') {
      searches.push(
        Destination.find({ isActive: true, $or: [{ name: regex }, { city: regex }, { country: regex }] })
          .limit(limit).lean()
          .then(r => ({ type: 'destination', results: r }))
      )
    }
    if (type === 'all' || type === 'monuments') {
      searches.push(
        Monument.find({ isActive: true, $or: [{ name: regex }, { 'location.city': regex }] })
          .limit(limit).lean()
          .then(r => ({ type: 'monument', results: r }))
      )
    }
    if (type === 'all' || type === 'hotels') {
      searches.push(
        Hotel.find({ isActive: true, $or: [{ name: regex }, { 'location.city': regex }] })
          .limit(limit).lean()
          .then(r => ({ type: 'hotel', results: r }))
      )
    }
    if (type === 'all' || type === 'guides') {
      searches.push(
        Guide.find({ isActive: true, $or: [{ name: regex }, { city: regex }] })
          .limit(limit).lean()
          .then(r => ({ type: 'guide', results: r }))
      )
    }

    const groups = await Promise.all(searches)
    const flat = groups.flatMap(g => g.results.map(r => ({ ...r as object, _type: g.type })))

    ok(res, { query: q, results: flat, count: flat.length })
  } catch (err) { next(err) }
}
