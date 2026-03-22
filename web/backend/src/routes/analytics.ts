import { Router } from 'express'
import {
  postEvent, getOverview, getLiveCount, getPopularMonuments, getRevenue,
  getBookingAnalytics, getActivity, getDashboardOverview,
} from '../controllers/analyticsController'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

// Track event — any authenticated user
router.post('/event', authenticate, postEvent)

// Read analytics — analyst+
router.get('/overview',            authenticate, requireMinRole('analyst'), getOverview)
router.get('/dashboard',           authenticate, requireMinRole('analyst'), getDashboardOverview)
router.get('/activity',            authenticate, requireMinRole('analyst'), getActivity)
router.get('/tourists/live-count', authenticate, requireMinRole('analyst'), getLiveCount)
router.get('/monuments/popular',   authenticate, requireMinRole('analyst'), getPopularMonuments)
router.get('/revenue',             authenticate, requireMinRole('analyst'), getRevenue)
router.get('/bookings',            authenticate, requireMinRole('analyst'), getBookingAnalytics)

export default router
