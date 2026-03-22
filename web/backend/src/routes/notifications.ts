import { Router } from 'express'
import {
  getNotifications, markRead, markAllRead, sendNotification,
  broadcastNotification, updateFcmToken,
} from '../controllers/notificationsController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

router.use(authenticate)
router.get('/', getNotifications)
router.patch('/:id/read', markRead)
router.patch('/read-all', markAllRead)
router.put('/fcm-token', updateFcmToken)
router.post('/send', requireMinRole('admin'), sendNotification)
router.post('/broadcast', requireMinRole('admin'), broadcastNotification)

export default router
