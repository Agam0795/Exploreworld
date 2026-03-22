import { Router } from 'express'
import { getItineraries, createItinerary, deleteItinerary, getItineraryById } from '../controllers/itineraryController'
import { authenticate } from '../middleware/authenticate'

const router = Router()

router.use(authenticate)
router.get('/', getItineraries)
router.post('/', createItinerary)
router.get('/:id', getItineraryById)
router.delete('/:id', deleteItinerary)

export default router
