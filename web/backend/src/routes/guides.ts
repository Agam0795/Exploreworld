import { Router } from 'express'
import { listGuides, getGuide, createGuide, updateGuide, updateAvailability, deleteGuide } from '../controllers/guidesController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

router.get('/', listGuides)
router.get('/:id', getGuide)
router.post('/', authenticate, createGuide)
router.put('/:id', authenticate, updateGuide)
router.patch('/:id/availability', authenticate, updateAvailability)
router.delete('/:id', authenticate, requireMinRole('admin'), deleteGuide)

export default router
