import { Router } from 'express'
import { listUsers, getUser, updateUser, deleteUser } from '../controllers/usersController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

router.use(authenticate)
router.get('/', requireMinRole('analyst'), listUsers)
router.get('/:id', requireMinRole('moderator'), getUser)
router.put('/:id', requireMinRole('admin'), updateUser)
router.delete('/:id', requireMinRole('admin'), deleteUser)

export default router
