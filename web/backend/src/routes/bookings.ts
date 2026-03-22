import { Router } from 'express'
import { getBookings, createBooking, cancelBooking, getBookingById } from '../controllers/bookingsController'
import { authenticate } from '../middleware/authenticate'

const router = Router()

router.use(authenticate)
router.get('/', getBookings)
router.post('/', createBooking)
router.get('/:id', getBookingById)
router.patch('/:id/cancel', cancelBooking)

export default router
