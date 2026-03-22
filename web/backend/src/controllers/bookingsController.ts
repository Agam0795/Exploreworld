import { Response, NextFunction } from 'express'
import { Booking } from '../models/Booking'
import { AuthRequest } from '../middleware/authenticate'

function genRef(type: string): string {
  const prefix = type.slice(0, 3).toUpperCase()
  return `EW-${prefix}-${Date.now().toString(36).toUpperCase()}`
}

export async function getBookings(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status, type } = req.query
    const filter: Record<string, unknown> = {}
    if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
      filter.user = req.user!.userId
    }
    if (status) filter.status = status
    if (type) filter.type = type
    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).populate('user', 'name email')
    res.json({ success: true, data: bookings, count: bookings.length })
  } catch (err) { next(err) }
}

export async function createBooking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { type, itemId, itemName, checkIn, checkOut, guests, nights, totalPrice, currency, specialRequests } = req.body
    if (!type || !itemId || !itemName || !totalPrice) { res.status(400).json({ success: false, message: 'type, itemId, itemName and totalPrice are required' }); return }
    const booking = await Booking.create({ user: req.user!.userId, type, itemId, itemName, bookingRef: genRef(type), checkIn, checkOut, guests: guests || 1, nights, totalPrice, currency: currency || 'USD', specialRequests })
    res.status(201).json({ success: true, data: booking })
  } catch (err) { next(err) }
}

export async function getBookingById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter: Record<string, unknown> = { _id: req.params.id }
    if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
      filter.user = req.user!.userId
    }
    const booking = await Booking.findOne(filter).populate('user', 'name email')
    if (!booking) { res.status(404).json({ success: false, message: 'Booking not found' }); return }
    res.json({ success: true, data: booking })
  } catch (err) { next(err) }
}

export async function cancelBooking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter: Record<string, unknown> = { _id: req.params.id }
    if (req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
      filter.user = req.user!.userId
    }
    const booking = await Booking.findOne(filter)
    if (!booking) { res.status(404).json({ success: false, message: 'Booking not found' }); return }
    if (booking.status === 'cancelled') { res.status(400).json({ success: false, message: 'Booking already cancelled' }); return }
    if (booking.status === 'completed') { res.status(400).json({ success: false, message: 'Cannot cancel a completed booking' }); return }
    booking.status = 'cancelled'
    await booking.save()
    res.json({ success: true, data: booking })
  } catch (err) { next(err) }
}
