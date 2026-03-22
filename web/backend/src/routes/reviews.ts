import { Router } from 'express'
import { getReviews, createReview, deleteReview } from '../controllers/reviewsController'
import { authenticate } from '../middleware/authenticate'

const router = Router()

router.get('/', getReviews)              // Public — GET /api/reviews?itemId=xxx&itemType=hotel
router.post('/', authenticate, createReview)
router.delete('/:id', authenticate, deleteReview)

export default router
