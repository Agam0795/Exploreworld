import { Router } from 'express'
import { getLiveTourists, getHeatmap, getUserHistory } from '../controllers/trackingController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

router.use(authenticate)
router.get('/live', requireMinRole('analyst'), getLiveTourists)
router.get('/heatmap', getHeatmap)
router.get('/history/:userId', requireMinRole('analyst'), getUserHistory)

export default router
