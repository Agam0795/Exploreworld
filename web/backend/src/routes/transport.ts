import { Router } from 'express'
import { listTransport, getTransport, createTransport, updateTransport, deleteTransport } from '../controllers/transportController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

router.get('/', listTransport)
router.get('/:id', getTransport)
router.post('/', authenticate, requireMinRole('admin'), createTransport)
router.put('/:id', authenticate, requireMinRole('admin'), updateTransport)
router.delete('/:id', authenticate, requireMinRole('admin'), deleteTransport)

export default router
