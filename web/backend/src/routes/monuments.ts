import { Router } from 'express'
import { listMonuments, getMonument, createMonument, updateMonument, deleteMonument, updateCapacity } from '../controllers/monumentsController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

router.get('/', listMonuments)
router.get('/:id', getMonument)
router.post('/', authenticate, requireMinRole('admin'), createMonument)
router.put('/:id', authenticate, requireMinRole('admin'), updateMonument)
router.delete('/:id', authenticate, requireMinRole('admin'), deleteMonument)
router.patch('/:id/capacity', authenticate, updateCapacity)

export default router
