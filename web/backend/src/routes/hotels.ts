import { Router } from 'express'
import { listHotels, getHotel, createHotel, updateHotel, deleteHotel } from '../controllers/hotelsController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

router.get('/', listHotels)
router.get('/:id', getHotel)
router.post('/', authenticate, requireMinRole('admin'), createHotel)
router.put('/:id', authenticate, requireMinRole('hotel_partner'), updateHotel)
router.delete('/:id', authenticate, requireMinRole('admin'), deleteHotel)

export default router
