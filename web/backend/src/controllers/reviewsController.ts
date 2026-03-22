import { Request, Response, NextFunction } from 'express'
import { Review } from '../models/Review'
import { AuthRequest } from '../middleware/authenticate'

export async function getReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { itemId, itemType, page = '1', limit = '10' } = req.query
    const filter: Record<string, unknown> = {}
    if (itemId) filter.itemId = itemId
    if (itemType) filter.itemType = itemType
    const skip = (Number(page) - 1) * Number(limit)
    const [reviews, total] = await Promise.all([Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)), Review.countDocuments(filter)])
    res.json({ success: true, data: reviews, total, page: Number(page), pages: Math.ceil(total / Number(limit)) })
  } catch (err) { next(err) }
}

export async function createReview(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { itemId, itemType, itemName, rating, title, content } = req.body
    if (!itemId || !itemType || !itemName || !rating || !title || !content) { res.status(400).json({ success: false, message: 'All fields are required' }); return }
    const existing = await Review.findOne({ user: req.user!.userId, itemId, itemType })
    if (existing) { res.status(409).json({ success: false, message: 'You have already reviewed this item' }); return }
    const review = await Review.create({ user: req.user!.userId, userName: req.body.userName || 'Traveler', itemId, itemType, itemName, rating: Math.min(5, Math.max(1, Number(rating))), title, content })
    res.status(201).json({ success: true, data: review })
  } catch (err) { next(err) }
}

export async function deleteReview(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const review = await Review.findOne({ _id: req.params.id, user: req.user!.userId })
    if (!review) { res.status(404).json({ success: false, message: 'Review not found' }); return }
    await review.deleteOne()
    res.json({ success: true, message: 'Review deleted' })
  } catch (err) { next(err) }
}
