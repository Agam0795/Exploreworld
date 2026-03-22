import { Router } from 'express'
import { listDestinations, getDestination, createDestination, updateDestination, deleteDestination } from '../controllers/destinationsController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

router.get('/', listDestinations)
router.get('/:id', getDestination)
router.post('/', authenticate, requireMinRole('admin'), createDestination)
router.put('/:id', authenticate, requireMinRole('admin'), updateDestination)
router.delete('/:id', authenticate, requireMinRole('admin'), deleteDestination)

export default router
