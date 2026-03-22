import { Response, NextFunction } from 'express'
import { Itinerary } from '../models/Itinerary'
import { AuthRequest } from '../middleware/authenticate'

export async function getItineraries(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter: Record<string, unknown> = {}
    if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
      filter.user = req.user!.userId
    }
    const itineraries = await Itinerary.find(filter).sort({ createdAt: -1 })
    res.json({ success: true, data: itineraries, count: itineraries.length })
  } catch (err) { next(err) }
}

export async function createItinerary(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body
    if (!body.title || !body.destination || !body.duration) { res.status(400).json({ success: false, message: 'title, destination and duration are required' }); return }
    const itinerary = await Itinerary.create({ ...body, user: req.user!.userId })
    res.status(201).json({ success: true, data: itinerary })
  } catch (err) { next(err) }
}

export async function getItineraryById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter: Record<string, unknown> = { _id: req.params.id }
    if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
      filter.user = req.user!.userId
    }
    const itinerary = await Itinerary.findOne(filter)
    if (!itinerary) { res.status(404).json({ success: false, message: 'Itinerary not found' }); return }
    res.json({ success: true, data: itinerary })
  } catch (err) { next(err) }
}

export async function deleteItinerary(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter: Record<string, unknown> = { _id: req.params.id }
    if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
      filter.user = req.user!.userId
    }
    const itinerary = await Itinerary.findOneAndDelete(filter)
    if (!itinerary) { res.status(404).json({ success: false, message: 'Itinerary not found' }); return }
    res.json({ success: true, message: 'Itinerary deleted' })
  } catch (err) { next(err) }
}
