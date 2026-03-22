import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { register, login, getMe, logout, refreshToken, firebaseBridge } from '../controllers/authController'
import { authenticate } from '../middleware/authenticate'

const router = Router()

const isProd = process.env.NODE_ENV === 'production'
const loginLimiter = rateLimit({
	windowMs: isProd ? 60 * 60 * 1000 : 5 * 60 * 1000,
	max: isProd ? 20 : 200,
	standardHeaders: true,
	legacyHeaders: false,
	skipSuccessfulRequests: true,
	message: {
		success: false,
		message: isProd
			? 'Too many login attempts. Please try again in an hour.'
			: 'Too many login attempts. Please wait 5 minutes and try again.',
	},
})

router.post('/register', loginLimiter, register)
router.post('/login', loginLimiter, login)
router.post('/refresh', refreshToken)
router.post('/firebase', firebaseBridge)
router.post('/logout', authenticate, logout)
router.get('/me', authenticate, getMe)

export default router
